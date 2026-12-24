import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import { downloadFile } from '../../utils/excel';
import { trungBinh, xuatSoDiem } from './xuatSoDiem';
import './SoDiem.css';

const EMPTY_EXAM = { id: null, title: '', exam_date: '', max_score: '10' };

function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function formatExamDate(value, language) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(language === 'en' ? 'en-GB' : 'vi-VN');
}

const formatScore = (value, language) => value.toLocaleString(language === 'en' ? 'en-US' : 'vi-VN', { maximumFractionDigits: 2 });
const scoreKey = (examId, studentId) => `${examId}:${studentId}`;

/**
 * Sổ điểm của một lớp: học sinh trong lớp, các bài kiểm tra và điểm.
 * Giáo viên phụ trách thì nhập được điểm. Trường xếp lớp được, admin chỉ xem.
 * Các nút ẩn hiện theo vai trò chỉ cho gọn màn hình, server vẫn kiểm tra quyền ở từng yêu cầu.
 */
export default function SoDiem({ classId, otherClasses, onClose, onChanged }) {
  const { user, authRequest } = useAuth();
  const { t, i18n } = useTranslation();
  const canArrange = user.role === 'school' || user.role === 'teacher';

  const [book, setBook] = useState(null);
  const [freeStudents, setFreeStudents] = useState([]);
  const [pickedStudent, setPickedStudent] = useState('');
  const [examForm, setExamForm] = useState(null);
  const [grading, setGrading] = useState(null); // { examId, values: { [studentId]: { score, note } } }
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    try {
      const [nextBook, free] = await Promise.all([
        authRequest(`/api/classes/${classId}/gradebook`),
        canArrange ? authRequest('/api/classes/unassigned-students') : { students: [] },
      ]);
      setBook(nextBook);
      setFreeStudents(free.students);
    } catch (err) {
      setNotice({ type: 'error', text: errorText(t, err, t('management_page.gradebook.error_load')) });
    }
  }, [authRequest, canArrange, classId, t]);

  useEffect(() => {
    setGrading(null);
    setExamForm(null);
    setNotice({ type: '', text: '' });
    load();
  }, [load]);

  const scores = useMemo(
    () => new Map((book?.scores || []).map((row) => [scoreKey(row.exam_id, row.student_id), row])),
    [book]
  );

  // Gửi một thay đổi, rồi tải lại để màn hình luôn đúng với database
  const send = async (path, options, successText) => {
    setBusy(true);
    setNotice({ type: '', text: '' });
    try {
      await authRequest(path, options);
      await load();
      onChanged();
      setNotice({ type: 'success', text: successText });
      return true;
    } catch (err) {
      setNotice({ type: 'error', text: errorText(t, err, t('management_page.gradebook.error_save')) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleAddStudent = async (event) => {
    event.preventDefault();
    if (await send(`/api/classes/${classId}/students/${pickedStudent}`, { method: 'PUT' }, t('management_page.gradebook.student_added'))) {
      setPickedStudent('');
    }
  };

  const handleRemoveStudent = (student) => {
    if (!window.confirm(t('management_page.gradebook.remove_confirm', { name: student.full_name }))) return;
    send(`/api/classes/${classId}/students/${student.id}`, { method: 'DELETE' }, t('management_page.gradebook.student_removed'));
  };

  const handleMoveStudent = (student, targetClassId) => {
    if (!targetClassId) return;
    send(`/api/classes/${targetClassId}/students/${student.id}`, { method: 'PUT' }, t('management_page.gradebook.student_moved'));
  };

  const handleSaveExam = async (event) => {
    event.preventDefault();
    const body = { class_id: classId, title: examForm.title, exam_date: examForm.exam_date, max_score: examForm.max_score };
    const saved = examForm.id
      ? await send(`/api/exams/${examForm.id}`, { method: 'PUT', body }, t('management_page.gradebook.exam_saved'))
      : await send('/api/exams', { method: 'POST', body }, t('management_page.gradebook.exam_created'));
    if (saved) setExamForm(null);
  };

  const handleDeleteExam = async () => {
    if (!window.confirm(t('management_page.gradebook.delete_exam_confirm', { title: examForm.title }))) return;
    if (await send(`/api/exams/${examForm.id}`, { method: 'DELETE' }, t('management_page.gradebook.exam_deleted'))) setExamForm(null);
  };

  const startGrading = (exam) => {
    const values = {};
    book.students.forEach((student) => {
      const row = scores.get(scoreKey(exam.id, student.id));
      if (student.in_class || row) {
        values[student.id] = { score: row ? formatScore(row.score, i18n.language) : '', note: row?.note || '' };
      }
    });
    setExamForm(null);
    setNotice({ type: '', text: '' });
    setGrading({ examId: exam.id, values });
  };

  const setGrade = (studentId, field, value) => {
    setGrading((prev) => ({
      ...prev,
      values: { ...prev.values, [studentId]: { ...prev.values[studentId], [field]: value } },
    }));
  };

  const handleSaveGrades = async () => {
    const body = {
      scores: Object.entries(grading.values).map(([studentId, value]) => ({
        student_id: Number(studentId),
        score: value.score.trim() === '' ? null : value.score,
        note: value.note,
      })),
    };
    if (await send(`/api/exams/${grading.examId}/scores`, { method: 'PUT', body }, t('management_page.gradebook.scores_saved'))) {
      setGrading(null);
    }
  };

  const layDiem = (examId, studentId) => scores.get(scoreKey(examId, studentId));

  const handleExport = () => {
    const say = (key, values) => t(`management_page.gradebook.${key}`, values);
    const name = book.class.class_name;
    const file = xuatSoDiem({
      book,
      layDiem,
      chu: {
        tieuDe: say('export_title', { name, date: formatExamDate(today(), i18n.language) }),
        stt: t('management_page.import.col_no'),
        hoTen: t('management_page.import.col_name_student'),
        tenDangNhap: t('management_page.import.col_username'),
        tenBai: (exam) => `${exam.title} (${say('out_of', { max: formatScore(exam.max_score, i18n.language) })})`,
        daRoi: say('left_class'),
        nhanXet: say('note'),
        trungBinh: say('class_average'),
        trang: say('export_sheet'),
      },
    });
    downloadFile(file, `${say('export_file', { name })}.xlsx`);
  };

  if (!book) {
    return (
      <div className="sd-panel">
        {notice.text ? <div className="ql-alert error" role="alert">{notice.text}</div> : <p>{t('management_page.gradebook.loading')}</p>}
        <button type="button" className="sd-btn ghost" onClick={onClose}>{t('management_page.gradebook.btn_close')}</button>
      </div>
    );
  }

  const canGrade = book.can_edit;
  const canMove = user.role === 'school';
  const gradingExam = grading && book.exams.find((exam) => exam.id === grading.examId);

  return (
    <div className="sd-panel">
      <div className="sd-head">
        <h3>{t('management_page.gradebook.title', { name: book.class.class_name })}</h3>
        <div className="sd-actions">
          {book.students.length > 0 && !grading ? (
            <button type="button" className="sd-btn ghost" onClick={handleExport}>{t('management_page.gradebook.btn_export')}</button>
          ) : null}
          <button type="button" className="sd-btn ghost" onClick={onClose}>{t('management_page.gradebook.btn_close')}</button>
        </div>
      </div>

      {notice.text ? (
        <div className={`ql-alert ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.text}</div>
      ) : null}

      {!grading && (canArrange || canGrade) ? (
        <div className="sd-tools">
          {canArrange ? (
            <form className="sd-inline" onSubmit={handleAddStudent}>
              <label htmlFor="sd-student">{t('management_page.gradebook.add_student')}</label>
              <select id="sd-student" value={pickedStudent} onChange={(event) => setPickedStudent(event.target.value)} required>
                <option value="">
                  {freeStudents.length > 0
                    ? t('management_page.gradebook.pick_student', { count: freeStudents.length })
                    : t('management_page.gradebook.no_free_student')}
                </option>
                {freeStudents.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.full_name} ({student.username}){student.old_class_name ? `, ${t('management_page.gradebook.old_class', { name: student.old_class_name })}` : ''}
                  </option>
                ))}
              </select>
              <button type="submit" className="sd-btn" disabled={busy || !pickedStudent}>{t('management_page.gradebook.btn_add_student')}</button>
            </form>
          ) : null}
          {canGrade && !examForm ? (
            <button type="button" className="sd-btn" onClick={() => setExamForm({ ...EMPTY_EXAM, exam_date: today() })}>
              {t('management_page.gradebook.btn_new_exam')}
            </button>
          ) : null}
        </div>
      ) : null}

      {examForm ? (
        <form className="sd-exam-form" onSubmit={handleSaveExam}>
          <label>
            {t('management_page.gradebook.exam_title')}
            <input
              value={examForm.title}
              maxLength={150}
              onChange={(event) => setExamForm((prev) => ({ ...prev, title: event.target.value }))}
              required
            />
          </label>
          <label>
            {t('management_page.gradebook.exam_date')}
            <input
              type="date"
              value={examForm.exam_date}
              onChange={(event) => setExamForm((prev) => ({ ...prev, exam_date: event.target.value }))}
              required
            />
          </label>
          <label>
            {t('management_page.gradebook.exam_max')}
            <input
              inputMode="decimal"
              value={examForm.max_score}
              onChange={(event) => setExamForm((prev) => ({ ...prev, max_score: event.target.value }))}
              required
            />
          </label>
          <div className="sd-actions">
            <button type="submit" className="sd-btn" disabled={busy}>{t('management_page.gradebook.btn_save_exam')}</button>
            <button type="button" className="sd-btn ghost" onClick={() => setExamForm(null)}>{t('management_page.users.btn_cancel')}</button>
            {examForm.id ? (
              <button type="button" className="sd-btn danger" onClick={handleDeleteExam} disabled={busy}>
                {t('management_page.gradebook.btn_delete_exam')}
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {grading ? (
        <div className="sd-grading">
          <p>{t('management_page.gradebook.grading_hint', { title: gradingExam.title, max: formatScore(gradingExam.max_score, i18n.language) })}</p>
          <div className="sd-actions">
            <button type="button" className="sd-btn" onClick={handleSaveGrades} disabled={busy}>{t('management_page.gradebook.btn_save_scores')}</button>
            <button type="button" className="sd-btn ghost" onClick={() => setGrading(null)} disabled={busy}>{t('management_page.users.btn_cancel')}</button>
          </div>
        </div>
      ) : null}

      <div className="ql-table-wrap">
        <table className="sd-table">
          <thead>
            <tr>
              <th>{t('management_page.scores.table_head_student')}</th>
              {(grading ? [gradingExam] : book.exams).map((exam) => (
                <th key={exam.id} className="sd-exam-head">
                  <span className="sd-exam-name">{exam.title}</span>
                  <span className="sd-exam-meta">
                    {formatExamDate(exam.exam_date, i18n.language)}, {t('management_page.gradebook.out_of', { max: formatScore(exam.max_score, i18n.language) })}
                  </span>
                  {canGrade && !grading ? (
                    <span className="sd-exam-links">
                      <button type="button" onClick={() => startGrading(exam)}>{t('management_page.gradebook.btn_grade')}</button>
                      <button type="button" onClick={() => setExamForm({ ...exam, max_score: formatScore(exam.max_score, i18n.language) })}>
                        {t('management_page.users.btn_edit')}
                      </button>
                    </span>
                  ) : null}
                </th>
              ))}
              {grading ? <th>{t('management_page.gradebook.note')}</th> : null}
              {canArrange && !grading ? <th>{t('management_page.users.table_head_actions')}</th> : null}
            </tr>
          </thead>
          <tbody>
            {book.students.length === 0 ? (
              <tr><td colSpan={book.exams.length + 2}>{t('management_page.gradebook.empty_class')}</td></tr>
            ) : null}
            {book.students.filter((student) => !grading || grading.values[student.id]).map((student) => (
              <tr key={student.id}>
                <td>
                  <strong>{student.full_name}</strong>
                  <span className="sd-username">{student.username}</span>
                  {!student.in_class ? <span className="sd-left">{t('management_page.gradebook.left_class')}</span> : null}
                </td>
                {grading ? (
                  <>
                    <td>
                      <input
                        className="sd-score-input"
                        inputMode="decimal"
                        aria-label={t('management_page.gradebook.score_of', { name: student.full_name })}
                        value={grading.values[student.id].score}
                        onChange={(event) => setGrade(student.id, 'score', event.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        maxLength={255}
                        aria-label={t('management_page.gradebook.note_of', { name: student.full_name })}
                        value={grading.values[student.id].note}
                        onChange={(event) => setGrade(student.id, 'note', event.target.value)}
                      />
                    </td>
                  </>
                ) : (
                  book.exams.map((exam) => {
                    const row = layDiem(exam.id, student.id);
                    return (
                      <td key={exam.id} className="sd-score">
                        {row ? formatScore(row.score, i18n.language) : <span className="sd-empty">{t('management_page.gradebook.no_score')}</span>}
                        {row?.note ? <span className="sd-note">{row.note}</span> : null}
                      </td>
                    );
                  })
                )}
                {canArrange && !grading ? (
                  <td className="ql-actions-cell">
                    {student.in_class ? (
                      <>
                        {canMove && otherClasses.length > 0 ? (
                          <select
                            className="sd-move"
                            value=""
                            aria-label={t('management_page.gradebook.move_label', { name: student.full_name })}
                            onChange={(event) => handleMoveStudent(student, event.target.value)}
                            disabled={busy}
                          >
                            <option value="">{t('management_page.gradebook.move_to')}</option>
                            {otherClasses.map((row) => <option key={row.id} value={row.id}>{row.class_name}</option>)}
                          </select>
                        ) : null}
                        <button type="button" className="ghost" onClick={() => handleRemoveStudent(student)} disabled={busy}>
                          {t('management_page.gradebook.btn_remove_student')}
                        </button>
                      </>
                    ) : null}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
          {!grading && scores.size > 0 ? (
            <tfoot>
              <tr>
                <th scope="row">{t('management_page.gradebook.class_average')}</th>
                {book.exams.map((exam) => {
                  const value = trungBinh(exam, book.students, layDiem);
                  return <td key={exam.id} className="sd-score">{value === null ? null : formatScore(value, i18n.language)}</td>;
                })}
                {canArrange ? <td></td> : null}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
