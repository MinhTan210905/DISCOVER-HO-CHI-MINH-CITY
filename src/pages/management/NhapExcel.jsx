import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import { downloadFile, ExcelError, findPeople, MAX_FILE_SIZE, readXlsx, writeXlsx } from '../../utils/excel';

const MAX_PEOPLE = 60; // trùng với server/routes/users.js
const MIN_PASSWORD = { student: 6, teacher: 10, school: 10 };

const sameName = (text) => text.normalize('NFC').toLowerCase();

/** Kiểm tra từng dòng trước khi gửi. `skip` là bỏ qua, `error` là phải sửa trong file. */
function checkPeople(people, { newRole, existingNames, t }) {
  const seen = new Set();
  return people.map((person) => {
    const username = person.username.toLowerCase();
    const say = (key, values) => t(`management_page.import.${key}`, values);
    if (existingNames.has(sameName(person.full_name))) return { ...person, skip: say('row_exists') };
    if (username && !/^[a-z0-9._-]{3,50}$/.test(username)) return { ...person, error: say('row_username') };
    if (username && seen.has(username)) return { ...person, error: say('row_duplicate') };
    if (username) seen.add(username);
    if (person.password && person.password.length < MIN_PASSWORD[newRole]) {
      return { ...person, error: say('row_password', { min: MIN_PASSWORD[newRole] }) };
    }
    return person;
  });
}

/** Thêm cả danh sách từ file Excel: giáo viên thêm lớp mình dạy, trường thêm giáo viên, admin thêm trường */
export default function NhapExcel({ newRole, classes, users, onCreated }) {
  const { authRequest } = useAuth();
  const { t } = useTranslation();
  const say = (key, values) => t(`management_page.import.${key}`, values);
  const fileRef = useRef(null);

  const [classId, setClassId] = useState('');
  const [people, setPeople] = useState(null);
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isClass = newRole === 'student';
  const chosenClass = classes.find((row) => row.id === Number(classId));

  const rows = useMemo(() => {
    if (!people) return [];
    const already = users.filter((user) => user.role === newRole && (!isClass || user.class_id === Number(classId)));
    return checkPeople(people, { newRole, existingNames: new Set(already.map((user) => sameName(user.full_name))), t });
  }, [people, users, newRole, isClass, classId, t]);
  const ready = rows.filter((row) => !row.skip && !row.error);
  const wrong = rows.filter((row) => row.error).length;

  const handleFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // chọn lại đúng file đó sau khi sửa thì vẫn đọc lại
    if (!file) return;

    setError('');
    setCreated(null);
    setPeople(null);
    try {
      if (/\.xls$/i.test(file.name)) throw new ExcelError('OLD_XLS');
      if (file.size > MAX_FILE_SIZE) throw new ExcelError('TOO_LARGE');
      const found = findPeople(readXlsx(await file.arrayBuffer()));
      if (!found) throw new ExcelError('NO_HEADER');
      if (found.length === 0) throw new ExcelError('EMPTY');
      if (found.length > MAX_PEOPLE) throw new ExcelError('TOO_MANY');
      setPeople(found);
    } catch (err) {
      const code = err instanceof ExcelError ? err.message : 'NOT_XLSX';
      setError(say(`file_${code}`, { max: MAX_PEOPLE }));
    }
  };

  const handleTemplate = () => {
    const blob = writeXlsx({
      title: say(`template_title_${newRole}`),
      head: [say('col_no'), say(`col_name_${newRole}`), say('col_username'), say('col_password')],
      rows: Array.from({ length: 40 }, (_, i) => [String(i + 1), '', '', '']),
      widths: [6, 36, 24, 20],
    });
    downloadFile(blob, `${say(`template_file_${newRole}`)}.xlsx`);
  };

  const handleCreate = async () => {
    setError('');
    setBusy(true);
    try {
      const payload = await authRequest('/api/users/import', {
        method: 'POST',
        body: {
          ...(isClass ? { class_id: Number(classId) } : {}),
          accounts: ready.map(({ full_name, username, password }) => ({ full_name, username, password })),
        },
      });
      setCreated({ accounts: payload.accounts, className: chosenClass?.class_name ?? '' });
      setPeople(null);
      onCreated();
    } catch (err) {
      setError(errorText(t, err, t('management_page.alerts.create_user_error')));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAccounts = () => {
    const blob = writeXlsx({
      title: say(`result_title_${newRole}`, { name: created.className }),
      head: [say('col_no'), say(`col_name_${newRole}`), say('col_username'), say('col_password')],
      rows: created.accounts.map((row, i) => [String(i + 1), row.full_name, row.username, row.password]),
      widths: [6, 36, 24, 20],
    });
    downloadFile(blob, `${say(`result_file_${newRole}`, { name: created.className })}.xlsx`);
  };

  if (isClass && classes.length === 0) {
    return (
      <div className="ql-import">
        <h3>{say('title_student')}</h3>
        <p>{say('no_class')}</p>
      </div>
    );
  }

  const needsClass = isClass && !classId;

  return (
    <div className="ql-import">
      <h3>{say(`title_${newRole}`)}</h3>
      <p>{say(`intro_${newRole}`)}</p>

      <div className="ql-import-tools">
        {isClass ? (
          <label className="ql-field">
            <span>{say('pick_class')}</span>
            <select value={classId} onChange={(event) => { setClassId(event.target.value); setCreated(null); }}>
              <option value="">{say('pick_class_empty')}</option>
              {classes.map((row) => (
                <option key={row.id} value={row.id}>{t('management_page.gradebook.title', { name: row.class_name })}</option>
              ))}
            </select>
          </label>
        ) : null}
        <button type="button" className="sd-btn" onClick={() => fileRef.current.click()} disabled={needsClass || busy}>
          {say('btn_file')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFile}
          aria-label={say('btn_file')}
          tabIndex={-1}
          className="ql-import-file"
        />
        <button type="button" className="ql-link" onClick={handleTemplate}>{say('btn_template')}</button>
      </div>

      {error ? <div className="ql-alert error" role="alert">{error}</div> : null}

      {people ? (
        <>
          <div className="ql-table-wrap ql-import-list">
            <table>
              <thead>
                <tr>
                  <th>{say('col_no')}</th>
                  <th>{say(`col_name_${newRole}`)}</th>
                  <th>{say('col_username')}</th>
                  <th>{say('col_password')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i} className={row.error ? 'ql-import-bad' : row.skip ? 'ql-import-skip' : undefined}>
                    <td>{i + 1}</td>
                    <td>
                      {row.full_name}
                      {row.error || row.skip ? <small>{row.error || row.skip}</small> : null}
                    </td>
                    <td>{row.username || <i>{say('auto')}</i>}</td>
                    <td>{row.password ? say('from_file') : <i>{say('auto')}</i>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ql-import-tools">
            <button type="button" className="sd-btn" onClick={handleCreate} disabled={busy || wrong > 0 || ready.length === 0}>
              {busy ? t('management_page.users.btn_submitting') : say('btn_create', { count: ready.length })}
            </button>
            <button type="button" className="ql-link" onClick={() => setPeople(null)} disabled={busy}>
              {t('management_page.users.btn_cancel')}
            </button>
            {wrong > 0 ? <span className="ql-import-note">{say('fix_first', { count: wrong })}</span> : null}
          </div>
        </>
      ) : null}

      {created ? (
        <>
          <div className="ql-alert success" role="status">{say('created', { count: created.accounts.length })}</div>
          <div className="ql-table-wrap ql-import-list">
            <table>
              <thead>
                <tr>
                  <th>{say('col_no')}</th>
                  <th>{say(`col_name_${newRole}`)}</th>
                  <th>{say('col_username')}</th>
                  <th>{say('col_password')}</th>
                </tr>
              </thead>
              <tbody>
                {created.accounts.map((row, i) => (
                  <tr key={row.username}>
                    <td>{i + 1}</td>
                    <td>{row.full_name}</td>
                    <td>{row.username}</td>
                    <td><code>{row.password}</code></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="ql-import-tools">
            <button type="button" className="sd-btn" onClick={handleSaveAccounts}>{say('btn_save')}</button>
          </div>
        </>
      ) : null}
    </div>
  );
}
