import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import { formatDay } from './dinhDang';

/**
 * Bảng tài khoản: đổi tên, đặt lại mật khẩu, khóa, xóa.
 * `columns` là các cột riêng của từng bảng, nằm giữa tên đăng nhập và ngày tạo: [{ title, value(account) }]
 */
export default function BangTaiKhoan({ accounts, nameTitle, columns, empty, loading, notify, onChanged }) {
  const { authRequest } = useAuth();
  const { t, i18n } = useTranslation();
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ full_name: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const run = async (work, done, failed) => {
    notify.clear();
    setSubmitting(true);
    try {
      await work();
      notify.success(t(`management_page.alerts.${done}`));
      setEditId(null);
      onChanged();
    } catch (err) {
      notify.error(errorText(t, err, t(`management_page.alerts.${failed}`)));
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (account) => {
    notify.clear();
    setEditId(account.id);
    setForm({ full_name: account.full_name || '', password: '' });
  };

  const handleInput = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (account) => {
    const body = { full_name: form.full_name.trim() };
    if (form.password.trim()) body.password = form.password;
    run(() => authRequest(`/api/users/${account.id}`, { method: 'PUT', body }), 'update_user_success', 'update_user_error');
  };

  const handleToggleLock = (account) => {
    const willLock = Boolean(account.is_active);
    if (willLock && !window.confirm(t('management_page.alerts.lock_confirm', { name: account.full_name }))) return;
    run(
      () => authRequest(`/api/users/${account.id}`, { method: 'PUT', body: { is_active: !willLock } }),
      willLock ? 'lock_success' : 'unlock_success',
      'update_user_error'
    );
  };

  const handleDelete = (account) => {
    if (!window.confirm(t('management_page.alerts.delete_confirm', { name: account.full_name }))) return;
    run(() => authRequest(`/api/users/${account.id}`, { method: 'DELETE' }), 'delete_success', 'delete_error');
  };

  if (accounts.length === 0) {
    return <p className="ql-empty">{loading ? t('management_page.users.loading_users') : empty}</p>;
  }

  return (
    <div className="ql-table-wrap">
      <table>
        <thead>
          <tr>
            <th>{nameTitle}</th>
            <th>{t('management_page.users.table_head_username')}</th>
            {columns.map((column) => <th key={column.title}>{column.title}</th>)}
            <th>{t('management_page.users.table_head_date')}</th>
            <th>{t('management_page.users.table_head_actions')}</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => {
            const isEditing = editId === account.id;
            return (
              <tr key={account.id}>
                <td>
                  {isEditing
                    ? <input name="full_name" value={form.full_name} onChange={handleInput} aria-label={nameTitle} />
                    : account.full_name || '-'}
                </td>
                <td>
                  {account.username}
                  {!account.is_active ? <span className="ql-status ql-status-rejected">{t('management_page.users.locked')}</span> : null}
                </td>
                {columns.map((column) => <td key={column.title}>{column.value(account)}</td>)}
                <td>{formatDay(account.created_at, i18n)}</td>
                <td className="ql-actions-cell">
                  {isEditing ? (
                    <>
                      <input
                        name="password"
                        type="password"
                        value={form.password}
                        onChange={handleInput}
                        placeholder={t('management_page.users.placeholder_new_pwd')}
                        aria-label={t('management_page.users.placeholder_new_pwd')}
                        autoComplete="new-password"
                      />
                      <button type="button" onClick={() => handleSave(account)} disabled={submitting}>{t('management_page.users.btn_save')}</button>
                      <button type="button" className="ghost" onClick={() => setEditId(null)}>{t('management_page.users.btn_cancel')}</button>
                    </>
                  ) : (
                    <>
                      <button type="button" onClick={() => beginEdit(account)}>{t('management_page.users.btn_edit')}</button>
                      <button type="button" className="ghost" onClick={() => handleToggleLock(account)} disabled={submitting}>
                        {t(`management_page.users.btn_${account.is_active ? 'lock' : 'unlock'}`)}
                      </button>
                      <button type="button" className="danger" onClick={() => handleDelete(account)} disabled={submitting}>
                        {t('management_page.users.btn_delete')}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
