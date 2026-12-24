import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import { DauMuc, TrangNoiDung } from '../../components/noidung/NoiDung';
import BanDoTroChoi from '../learning/BanDoTroChoi';
import BiaTroChoi from '../learning/BiaTroChoi';
import { GAME_DEFS } from '../learning/gameDefs';
import '../learning/BaiTap.css';
import './KetQua.css';

// Mã trò chơi trong database, vài trò viết khác với địa chỉ trang
const MA_TRO = { 'tro-choi-di-tich-lich-su': 'di_tich' };
const maTro = (id) => MA_TRO[id] ?? id.replace('tro-choi-', '').replaceAll('-', '_');

/** Gộp các lượt chơi thành chín trò: điểm cao nhất, số lượt, lần chơi gần nhất */
function gopTheoTro(scores) {
  return GAME_DEFS.map((tro) => {
    const luot = scores.filter((row) => row.game_id === maTro(tro.id));
    return {
      ...tro,
      luot: luot.length,
      caoNhat: Math.max(0, ...luot.map((row) => row.score)),
      ganNhat: luot.map((row) => row.completed_at).sort().at(-1),
      status: luot.length > 0 ? 'completed' : 'not-started',
    };
  });
}

// Trang riêng của học sinh: điểm bài kiểm tra cô nhập và kết quả trò chơi của chính em
export default function KetQua() {
  const { user, authRequest } = useAuth();
  const { t, i18n } = useTranslation();
  const [exams, setExams] = useState(null);
  const [games, setGames] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([authRequest('/api/exams/my'), authRequest('/api/scores/my')])
      .then(([examPayload, gamePayload]) => {
        if (cancelled) return;
        setExams(examPayload.exams);
        setGames(gamePayload.scores);
      })
      .catch((err) => {
        if (!cancelled) setError(errorText(t, err, t('student_page.error_load')));
      });
    return () => {
      cancelled = true;
    };
  }, [authRequest, t]);

  const locale = i18n.language === 'en' ? 'en-GB' : 'vi-VN';
  const formatNumber = (value) => value.toLocaleString(locale, { maximumFractionDigits: 2 });
  const formatDate = (value) => new Date(value.length === 10 ? `${value}T00:00:00` : value).toLocaleDateString(locale);

  const chinTro = gopTheoTro(games ?? []).map((tro) => ({
    ...tro,
    title: t(tro.nameKey),
    nhan: tro.luot > 0 ? t('student_page.best', { score: tro.caoNhat }) : t('student_page.not_played'),
  }));
  const daChoi = chinTro.filter((tro) => tro.luot > 0).length;

  return (
    <TrangNoiDung ma="ket-qua">
      <section className="kq-dau">
        <div className="nd-khung">
          <h1>{t('student_page.title')}</h1>
          <div className="kq-dau-duoi">
            <div>
              <p className="kq-ten">
                {user.full_name}
                {user.class_name ? `, ${t('student_page.class', { name: user.class_name })}` : ''}
              </p>
              <Link to="/doi-mat-khau">{t('header.change_password')}</Link>
            </div>
            {games && exams ? (
              <dl>
                <div>
                  <dt>{t('student_page.stat_games')}</dt>
                  <dd>{daChoi}/{chinTro.length}</dd>
                </div>
                <div>
                  <dt>{t('student_page.stat_exams')}</dt>
                  <dd>{exams.length}</dd>
                </div>
              </dl>
            ) : null}
          </div>
          {error ? <p className="kq-error" role="alert">{error}</p> : null}
        </div>
        <BanDoTroChoi cac={chinTro} />
      </section>

      {exams ? (
        <section className="kq-bai">
          <div className="nd-khung">
            <DauMuc tieuDe={t('student_page.exams')} />
            {exams.length === 0 ? <p className="kq-trong">{t('student_page.no_exams')}</p> : (
              <ul>
                {exams.map((exam) => (
                  <li key={exam.id}>
                    <p className="kq-diem">
                      <b>{formatNumber(exam.score)}</b>
                      <small>/{formatNumber(exam.max_score)}</small>
                    </p>
                    <div>
                      <h3>{exam.title}</h3>
                      <p className="kq-ngay">{formatDate(exam.exam_date)}</p>
                      {exam.note ? <p className="kq-loi-co">{exam.note}</p> : null}
                    </div>
                    <span className="kq-vach" aria-hidden="true"><i style={{ width: `${Math.min(100, (exam.score / exam.max_score) * 100)}%` }} /></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ) : null}

      {games ? (
        <section className="kq-tro">
          <div className="nd-khung">
            <DauMuc tieuDe={t('student_page.games')} moTa={games.length === 0 ? t('student_page.no_games') : undefined} />
          </div>
          <ul>
            {chinTro.map((tro) => (
              <li key={tro.id} className={`bt-o-${tro.id.replace('tro-choi-', '')}${tro.luot > 0 ? ' kq-da-choi' : ''}`}>
                <BiaTroChoi game={tro} />
                <div className="kq-chu">
                  <h3><Link to={tro.route}>{tro.title}</Link></h3>
                  {tro.luot > 0 ? (
                    <>
                      <p className="kq-diem"><b>{tro.caoNhat}</b><small>/100</small></p>
                      <p>{t('student_page.plays', { count: tro.luot })}, {formatDate(tro.ganNhat)}</p>
                    </>
                  ) : (
                    <p>{t('student_page.not_played')}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </TrangNoiDung>
  );
}
