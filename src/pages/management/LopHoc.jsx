import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import Field from './Field';
import SoDiem from './SoDiem';

const STATUS_CLASS = { pending: 'ql-status-pending', approved: 'ql-status-approved', rejected: 'ql-status-rejected' };

export function TrangThai({ status }) {
  const { t } = useTranslation();
  return <span className={`ql-status ${STATUS_CLASS[status] ?? ''}`}>{t(`management_page.classes.status_${status}`)}</span>;
}

/**
 * Form mở lớp: trường tạo là dùng được ngay, giáo viên gửi yêu cầu rồi chờ trường duyệt.
 */
export function ThemLop({ teachers, notify, onCreated }) {
  const { user, authRequest } = useAuth();
  const { t } = useTranslation();
  const isSchool = user.role === 'school';
  const [form, setForm] = useState({ class_name: '', teacher_id: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleInput = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    notify.clear();
    setSubmitting(true);
    try {
      const body = { class_name: form.class_name.trim() };
      if (isSchool && form.teacher_id) body.teacher_id = Number(form.teacher_id);
      await authRequest('/api/classes', { method: 'POST', body });
      notify.success(t(`management_page.alerts.${isSchool ? 'create' : 'request'}_class_success`));
      setForm({ class_name: '', teacher_id: '' });
      onCreated();
    } catch (err) {
      notify.error(errorText(t, err, t('management_page.alerts.create_class_error')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="ql-create-form" onSubmit={handleSubmit}>
      <Field label={t('management_page.classes.placeholder_class_name')}>
        <input name="class_name" value={form.class_name} onChange={handleInput} required />
      </Field>
      {isSchool ? (
        <Field label={t('management_page.classes.table_head_teacher')}>
          <select name="teacher_id" value={form.teacher_id} onChange={handleInput}>
            <option value="">{t('management_page.classes.placeholder_select_teacher')}</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>{teacher.full_name} ({teacher.username})</option>
            ))}
          </select>
        </Field>
      ) : null}
      <button type="submit" disabled={submitting}>
        {t(`management_page.classes.btn_${isSchool ? 'create' : 'request'}_class`)}
      </button>
    </form>
  );
}

/**
 * Danh sách lớp và sổ điểm của lớp đang mở. Admin chỉ xem, trường duyệt lớp, giáo viên xin chuyển hoặc rời lớp.
 * `classes` là các lớp hiện trong bảng, `allClasses` là mọi lớp của trường, dùng khi chuyển học sinh.
 */
export function BangLop({ classes, allClasses, schools, teachers, loading, empty, notify, onChanged }) {
  const { user, authRequest } = useAuth();
  const { t } = useTranslation();
  const { role } = user;
  const [openId, setOpenId] = useState(null);
  const [transferId, setTransferId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Giáo viên chỉ dạy một lớp thì mở sẵn sổ điểm lớp đó
  const openedOnce = useRef(false);
  useEffect(() => {
    if (role !== 'teacher' || openedOnce.current || classes.length === 0) return;
    openedOnce.current = true;
    const ready = classes.filter((row) => row.approval_status === 'approved');
    if (ready.length === 1) setOpenId(ready[0].id);
  }, [classes, role]);

  const run = async (path, options, done, failed) => {
    notify.clear();
    setSubmitting(true);
    try {
      await authRequest(path, options);
      notify.success(t(`management_page.alerts.${done}`));
      setTransferId(null);
      onChanged();
    } catch (err) {
      notify.error(errorText(t, err, t(`management_page.alerts.${failed}`)));
    } finally {
      setSubmitting(false);
    }
  };

  const review = (id, status) =>
    run(`/api/classes/${id}/approval`, { method: 'PATCH', body: { status } }, 'approve_class_success', 'approve_class_error');
  const leave = (id) =>
    run(`/api/classes/${id}/transfer-requests`, { method: 'POST', body: { action: 'unassign' } }, 'request_unassign_success', 'request_unassign_error');
  const transfer = (teacherId) =>
    run(
      `/api/classes/${transferId}/transfer-requests`,
      { method: 'POST', body: { action: 'transfer', target_teacher_id: teacherId } },
      'request_transfer_success',
      'request_transfer_error'
    );

  if (classes.length === 0) {
    return <p className="ql-empty">{loading ? t('management_page.classes.loading_classes') : empty}</p>;
  }

  return (
    <>
      <div className="ql-table-wrap">
        <table>
          <thead>
            <tr>
              <th>{t('management_page.classes.table_head_class')}</th>
              {role === 'admin' ? <th>{t('management_page.users.table_head_school')}</th> : null}
              {role !== 'teacher' ? <th>{t('management_page.classes.table_head_teacher')}</th> : null}
              <th>{t('management_page.classes.table_head_size')}</th>
              <th>{t('management_page.classes.table_head_status')}</th>
              <th>{t('management_page.classes.table_head_actions')}</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((row) => {
              const isApproved = row.approval_status === 'approved';
              return (
                <tr key={row.id} className={openId === row.id ? 'sd-open-row' : ''}>
                  <td>{row.class_name}</td>
                  {role === 'admin' ? <td>{schools.find((school) => school.id === row.school_id)?.full_name || '-'}</td> : null}
                  {role !== 'teacher' ? <td>{row.teacher_name || '-'}</td> : null}
                  <td>{row.student_count}</td>
                  <td><TrangThai status={row.approval_status} /></td>
                  <td className="ql-actions-cell">
                    {isApproved ? (
                      <button type="button" onClick={() => setOpenId(row.id)}>{t('management_page.classes.btn_open')}</button>
                    ) : null}
                    {role === 'school' && row.approval_status === 'pending' ? (
                      <>
                        <button type="button" onClick={() => review(row.id, 'approved')} disabled={submitting}>{t('management_page.classes.btn_approve')}</button>
                        <button type="button" className="danger" onClick={() => review(row.id, 'rejected')} disabled={submitting}>{t('management_page.classes.btn_reject')}</button>
                      </>
                    ) : null}
                    {role === 'teacher' && isApproved ? (
                      <>
                        <button type="button" onClick={() => setTransferId(row.id)}>{t('management_page.classes.btn_request_transfer')}</button>
                        <button type="button" className="ghost" onClick={() => leave(row.id)} disabled={submitting}>{t('management_page.classes.btn_request_unassign')}</button>
                      </>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {openId && classes.some((row) => row.id === openId) ? (
        <SoDiem
          classId={openId}
          otherClasses={allClasses.filter((row) => row.id !== openId && row.approval_status === 'approved')}
          onClose={() => setOpenId(null)}
          onChanged={onChanged}
        />
      ) : null}

      {transferId ? (
        <HopChuyenLop
          teachers={teachers.filter((teacher) => teacher.id !== user.id)}
          submitting={submitting}
          onSubmit={transfer}
          onClose={() => setTransferId(null)}
        />
      ) : null}
    </>
  );
}

function HopChuyenLop({ teachers, submitting, onSubmit, onClose }) {
  const { t } = useTranslation();
  const [teacherId, setTeacherId] = useState('');

  return (
    <div className="ql-modal-overlay" role="dialog" aria-modal="true" aria-label={t('management_page.transfer_modal.title')}>
      <div className="ql-modal-card">
        <h3>{t('management_page.transfer_modal.title')}</h3>
        <p>{t('management_page.transfer_modal.desc')}</p>
        <select
          value={teacherId}
          onChange={(event) => setTeacherId(event.target.value)}
          aria-label={t('management_page.transfer_modal.select_teacher')}
        >
          <option value="">{t('management_page.transfer_modal.select_teacher')}</option>
          {teachers.map((teacher) => (
            <option key={teacher.id} value={teacher.id}>{teacher.full_name} ({teacher.username})</option>
          ))}
        </select>
        <div className="ql-modal-actions">
          <button type="button" onClick={() => onSubmit(Number(teacherId))} disabled={submitting || !teacherId}>
            {t('management_page.transfer_modal.btn_submit')}
          </button>
          <button type="button" className="ghost" onClick={onClose}>{t('management_page.transfer_modal.btn_cancel')}</button>
        </div>
      </div>
    </div>
  );
}

/** Yêu cầu chuyển lớp hoặc rời lớp: giáo viên gửi, trường duyệt */
export function YeuCauLop({ requests, notify, onChanged }) {
  const { user, authRequest } = useAuth();
  const { t } = useTranslation();
  const [submitting, setSubmitting] = useState(false);

  const run = async (path, options, done, failed) => {
    notify.clear();
    setSubmitting(true);
    try {
      await authRequest(path, options);
      notify.success(t(`management_page.alerts.${done}`));
      onChanged();
    } catch (err) {
      notify.error(errorText(t, err, t(`management_page.alerts.${failed}`)));
    } finally {
      setSubmitting(false);
    }
  };

  const review = (id, status) =>
    run(`/api/classes/transfer-requests/${id}/review`, { method: 'PATCH', body: { status } }, 'review_transfer_success', 'review_transfer_error');
  const cancel = (id) => {
    if (!window.confirm(t('management_page.alerts.cancel_request_confirm'))) return;
    run(`/api/classes/transfer-requests/${id}`, { method: 'DELETE' }, 'cancel_request_success', 'cancel_request_error');
  };

  return (
    <div className="ql-table-wrap">
      <table>
        <thead>
          <tr>
            {['class', 'action', 'sender', 'receiver', 'status', 'actions'].map((key) => (
              <th key={key}>{t(`management_page.requests.table_head_${key}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id}>
              <td>{request.class_name}</td>
              <td>{t(`management_page.requests.action_${request.action}`)}</td>
              <td>{request.requester_name || '-'}</td>
              <td>{request.target_teacher_name || '-'}</td>
              <td><TrangThai status={request.status} /></td>
              <td className="ql-actions-cell">
                {request.status === 'pending' && user.role === 'school' ? (
                  <>
                    <button type="button" onClick={() => review(request.id, 'approved')} disabled={submitting}>{t('management_page.classes.btn_approve')}</button>
                    <button type="button" className="danger" onClick={() => review(request.id, 'rejected')} disabled={submitting}>{t('management_page.classes.btn_reject')}</button>
                  </>
                ) : null}
                {request.status === 'pending' && user.role === 'teacher' ? (
                  <button type="button" className="danger" onClick={() => cancel(request.id)} disabled={submitting}>{t('management_page.requests.btn_cancel_request')}</button>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
