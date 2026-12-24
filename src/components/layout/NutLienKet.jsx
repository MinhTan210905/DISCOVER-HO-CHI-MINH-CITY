import { useTranslation } from 'react-i18next';
import { LIEN_KET } from '../../constants/lienKet';

/** Hàng nút tới website, Facebook, YouTube của trường và số điện thoại liên hệ */
export default function NutLienKet({ className }) {
  const { t } = useTranslation();

  return (
    <div className={className}>
      {LIEN_KET.map(({ ma, icon, to }) => {
        const ten = t(`footer.links.${ma}`);
        const raNgoai = to.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
        return (
          <a key={ma} href={to} title={ten} aria-label={ten} {...raNgoai}>
            <i className={icon} aria-hidden="true"></i>
          </a>
        );
      })}
    </div>
  );
}
