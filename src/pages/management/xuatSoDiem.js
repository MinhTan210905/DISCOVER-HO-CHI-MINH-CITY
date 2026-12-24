import { columnLetter, writeXlsx } from '../../utils/excel';

const DONG_DAU = 3; // dòng 1 là tên file, dòng 2 là tiêu đề cột

/** Điểm trung bình của các em đã có điểm, chưa em nào có thì trả về null */
export function trungBinh(exam, students, layDiem) {
  const diem = students.map((student) => layDiem(exam.id, student.id)?.score).filter((score) => score !== undefined);
  return diem.length > 0 ? diem.reduce((tong, score) => tong + score, 0) / diem.length : null;
}

/**
 * Sổ điểm một lớp thành file Excel: mỗi bài kiểm tra một cột, bài nào có nhận xét thì thêm cột nhận xét.
 * Điểm ghi dạng số và dòng trung bình là công thức, nên thầy cô sửa hay tính tiếp trong Excel được luôn.
 */
export function xuatSoDiem({ book, layDiem, chu }) {
  const { students, exams } = book;
  const cot = exams.flatMap((exam) => {
    const coNhanXet = students.some((student) => layDiem(exam.id, student.id)?.note);
    return [{ exam, kieu: 'diem' }, ...(coNhanXet ? [{ exam, kieu: 'nhan-xet' }] : [])];
  });

  const rows = students.map((student, i) => [
    i + 1,
    student.in_class ? student.full_name : `${student.full_name} (${chu.daRoi})`,
    student.username,
    ...cot.map(({ exam, kieu }) => {
      const row = layDiem(exam.id, student.id);
      return (kieu === 'diem' ? row?.score : row?.note) ?? '';
    }),
  ]);

  const dongCuoi = DONG_DAU + students.length - 1;
  rows.push([
    '',
    chu.trungBinh,
    '',
    ...cot.map(({ exam, kieu }, i) => {
      const value = kieu === 'diem' ? trungBinh(exam, students, layDiem) : null;
      const chuCot = columnLetter(i + 3);
      return value === null ? '' : { formula: `AVERAGE(${chuCot}${DONG_DAU}:${chuCot}${dongCuoi})`, value };
    }),
  ]);

  return writeXlsx({
    title: chu.tieuDe,
    head: [chu.stt, chu.hoTen, chu.tenDangNhap, ...cot.map(({ exam, kieu }) => (kieu === 'diem' ? chu.tenBai(exam) : chu.nhanXet))],
    rows,
    widths: [6, 30, 20, ...cot.map(({ exam, kieu }) => (kieu === 'diem' ? Math.min(34, Math.max(14, chu.tenBai(exam).length + 3)) : 34))],
    sheetName: chu.trang,
  });
}
