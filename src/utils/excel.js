// Đọc và ghi file Excel (.xlsx) ngay trong trình duyệt, file không gửi đi đâu cả.
// File .xlsx thật ra là một file zip, bên trong là các trang tính viết bằng XML.
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export class ExcelError extends Error {}

const tags = (node, name) => [...node.getElementsByTagNameNS('*', name)];

function parseXml(bytes) {
  if (!bytes) throw new ExcelError('NOT_XLSX');
  const doc = new DOMParser().parseFromString(strFromU8(bytes), 'application/xml');
  if (tags(doc, 'parsererror').length > 0) throw new ExcelError('NOT_XLSX');
  return doc;
}

// Chữ trong một ô có thể bị cắt thành nhiều đoạn khi tô đậm một phần. Bỏ phần phiên âm <rPh>.
const textOf = (node) =>
  tags(node, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join('');

const columnOf = (ref) => [...ref.replace(/\d+/g, '')].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1;

// Đường dẫn của trang tính đầu tiên theo đúng thứ tự người dùng thấy trong Excel
function firstSheetPath(files) {
  const workbook = parseXml(files['xl/workbook.xml']);
  const sheet = tags(workbook, 'sheet').find((node) => !/hidden/i.test(node.getAttribute('state') ?? ''));
  const relationId = [...(sheet?.attributes ?? [])].find((attr) => attr.localName === 'id' && attr.name !== 'id')?.value;
  const relation = tags(parseXml(files['xl/_rels/workbook.xml.rels']), 'Relationship').find((node) => node.getAttribute('Id') === relationId);
  if (!relation) throw new ExcelError('NOT_XLSX');
  const target = relation.getAttribute('Target');
  return target.startsWith('/') ? target.slice(1) : `xl/${target}`;
}

/** Trả về các dòng của trang tính đầu tiên, mỗi dòng là một mảng chữ */
export function readXlsx(buffer) {
  let files;
  try {
    files = unzipSync(new Uint8Array(buffer), {
      filter: (file) => /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(file.name),
    });
  } catch {
    throw new ExcelError('NOT_XLSX');
  }

  const sheet = parseXml(files[firstSheetPath(files)]);
  const shared = files['xl/sharedStrings.xml'] ? tags(parseXml(files['xl/sharedStrings.xml']), 'si').map(textOf) : [];

  return tags(sheet, 'row').map((row) => {
    const cells = [];
    tags(row, 'c').forEach((cell, index) => {
      const value = tags(cell, 'v')[0]?.textContent ?? '';
      const type = cell.getAttribute('t');
      const text = type === 's' ? shared[Number(value)] ?? '' : type === 'inlineStr' ? textOf(cell) : type === 'e' ? '' : value;
      const ref = cell.getAttribute('r');
      cells[ref ? columnOf(ref) : index] = text.normalize('NFC').replace(/\s+/g, ' ').trim();
    });
    return Array.from(cells, (text) => text ?? '');
  });
}

// ─── Tìm danh sách người trong file ───

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();

const HEADERS = {
  fullName: /^((ho (va )?ten|ten)( day du)?( (hoc sinh|hs|giao vien|gv))?|ten truong|truong|full ?name|name|school name|student name)$/,
  familyName: /^(ho|ho (va )?(ten )?(dem|lot)|last name)$/,
  username: /^(ten dang nhap|tai khoan|username|user)$/,
  password: /^(mat khau|password)$/,
  order: /^(stt|tt|so tt|so thu tu|no\.?|#)$/,
};

function findHeader(rows) {
  for (const [index, row] of rows.slice(0, 30).entries()) {
    const names = row.map(plain);
    const find = (key) => names.findIndex((name) => HEADERS[key].test(name));
    const columns = Object.fromEntries(Object.keys(HEADERS).map((key) => [key, find(key)]));
    if (columns.fullName >= 0 && row.filter(Boolean).length >= (rows.some((r) => r.filter(Boolean).length > 1) ? 2 : 1)) {
      return { index, columns, names };
    }
  }
  return null;
}

/**
 * Danh sách lớp ở trường có nhiều kiểu: có dòng tiêu đề phía trên, họ và tên chung một cột,
 * tách hai cột "Họ đệm" và "Tên", hoặc gộp ô "Họ và tên" trên hai cột. Hàm này nhận cả ba kiểu.
 */
export function findPeople(rows) {
  const header = findHeader(rows);
  if (!header) return null;
  const { index, columns, names } = header;
  const { fullName, familyName, username, password, order } = columns;
  const body = rows.slice(index + 1);

  // Ô tiêu đề bên phải để trống mà bên dưới toàn chữ: đó là cột tên của ô gộp
  const right = fullName + 1;
  const looksLikeNames = body.filter((row) => row[fullName] && /^\p{L}+$/u.test(row[right] ?? '')).length;
  const isMerged = familyName < 0 && !names[right] && looksLikeNames > body.filter((row) => row[fullName]).length / 2;

  return body
    .filter((row) => row[fullName] && /\p{L}/u.test(row[fullName]))
    // Có cột số thứ tự thì dòng không có số là dòng ghi chú cuối danh sách
    .filter((row) => order < 0 || /^\d+(\.0+)?$/.test(row[order] ?? ''))
    .filter((row) => !/^(tong( so| cong)?|danh sach|giao vien chu nhiem|nguoi lap|hieu truong)\b/.test(plain(row[fullName])))
    .map((row) => ({
      full_name: [familyName >= 0 ? row[familyName] : '', row[fullName], isMerged ? row[right] : ''].filter(Boolean).join(' '),
      username: username >= 0 ? row[username] ?? '' : '',
      password: password >= 0 ? row[password] ?? '' : '',
    }));
}

// ─── Ghi file ───

const escapeXml = (text) =>
  String(text)
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'http://schemas.openxmlformats.org';

/** Số thứ tự cột (từ 0) thành chữ trong Excel: 0 là A, 26 là AA */
export function columnLetter(index) {
  const last = String.fromCharCode(65 + (index % 26));
  return index < 26 ? last : columnLetter(Math.floor(index / 26) - 1) + last;
}

/**
 * Tạo file .xlsx một trang tính. `title` là dòng chữ trên cùng, `head` là hàng tiêu đề cột.
 * Chữ luôn ghi dạng chữ, nên tên bắt đầu bằng dấu = không bị Excel hiểu là công thức.
 * Ô kiểu number ghi dạng số để tính tiếp được. Công thức chỉ có khi mình tự đưa vào: { formula, value }.
 */
export function writeXlsx({ title, head, rows, widths, sheetName = 'Danh sach' }) {
  const cell = (value, ref, style) => {
    if (typeof value === 'number') return `<c r="${ref}" s="${style === 3 ? 4 : style}"><v>${value}</v></c>`;
    if (value?.formula) return `<c r="${ref}" s="5"><f>${escapeXml(value.formula)}</f><v>${value.value}</v></c>`;
    return `<c r="${ref}" t="inlineStr" s="${style}"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
  };
  const line = (cells, number, style) =>
    `<row r="${number}">${cells.map((value, i) => cell(value, `${columnLetter(i)}${number}`, style)).join('')}</row>`;

  const sheet =
    `${XML}<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>` +
    '<sheetViews><sheetView workbookViewId="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
    `<cols>${widths.map((width, i) => `<col min="${i + 1}" max="${i + 1}" width="${width}" customWidth="1"/>`).join('')}</cols>` +
    `<sheetData>${line([title], 1, 1)}${line(head, 2, 2)}${rows.map((row, i) => line(row, i + 3, 3)).join('')}</sheetData>` +
    `<mergeCells count="1"><mergeCell ref="A1:${columnLetter(head.length - 1)}1"/></mergeCells>` +
    '<pageSetup paperSize="9" fitToWidth="1" fitToHeight="0"/></worksheet>'; // in vừa khổ A4

  const border = (side) => `<${side} style="thin"><color rgb="FFB9C7D3"/></${side}>`;
  const styles =
    `${XML}<styleSheet xmlns="${NS}/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0#"/></numFmts>` +
    '<fonts count="3"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="13"/><name val="Arial"/></font>' +
    '<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF0B4470"/></patternFill></fill></fills>' +
    `<borders count="2"><border/><border>${['left', 'right', 'top', 'bottom'].map(border).join('')}</border></borders>` +
    '<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="6"><xf/><xf fontId="1" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
    '<xf fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="49" borderId="1" applyNumberFormat="1" applyBorder="1"/>' +
    '<xf borderId="1" applyBorder="1"/><xf numFmtId="164" fontId="1" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  const zipped = zipSync({
    '[Content_Types].xml': strToU8(
      `${XML}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'
    ),
    '_rels/.rels': strToU8(
      `${XML}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`
    ),
    'xl/workbook.xml': strToU8(
      `${XML}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      `${XML}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `<Relationship Id="rId2" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`
    ),
    'xl/worksheets/sheet1.xml': strToU8(sheet),
    'xl/styles.xml': strToU8(styles),
  });
  return new Blob([zipped], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function downloadFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
