import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const plain = (text) => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

/** Admin tìm một giáo viên hay học sinh trong mọi trường: theo tên, vai trò và trường */
export default function LocTaiKhoan({ people, schools, children }) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const [role, setRole] = useState('');
  const [schoolId, setSchoolId] = useState('');

  const wanted = plain(text.trim());
  const found = people.filter(
    (person) =>
      (!role || person.role === role) &&
      (!schoolId || person.school_id === Number(schoolId)) &&
      (!wanted || plain(person.full_name).includes(wanted) || plain(person.username).includes(wanted))
  );

  return (
    <>
      <div className="ql-filter-bar">
        <label htmlFor="ql-filter-name">{t('management_page.users.filter_name')}</label>
        <input id="ql-filter-name" type="search" value={text} onChange={(event) => setText(event.target.value)} autoComplete="off" />

        <label htmlFor="ql-filter-role">{t('management_page.users.filter_role')}</label>
        <select id="ql-filter-role" value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">{t('management_page.users.filter_role_all')}</option>
          <option value="teacher">{t('common.roles.teacher')}</option>
          <option value="student">{t('common.roles.student')}</option>
        </select>

        <label htmlFor="ql-filter-school">{t('management_page.users.filter_school')}</label>
        <select id="ql-filter-school" value={schoolId} onChange={(event) => setSchoolId(event.target.value)}>
          <option value="">{t('management_page.users.filter_school_all')}</option>
          {schools.map((school) => <option key={school.id} value={school.id}>{school.full_name}</option>)}
        </select>
      </div>
      {children(found)}
    </>
  );
}
