import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { errorText } from '../../services/api';
import './KetQua.css';

const GAME_TITLE_KEYS = { dia_li_tu_nhien: 'tu_nhien', nhan_vat_lich_su: 'nhan_vat' };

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
  const gameTitle = (id) => t(`learning_page.quiz.games.${GAME_TITLE_KEYS[id] || id}.title`, { defaultValue: id });

  return (
    <section className="kq-page">
      {/* Dải màu đậm nằm dưới thanh menu trong suốt, để chữ trắng của menu vẫn đọc được */}
      <div className="kq-band">
        <h1>{t('student_page.title')}</h1>
        <p>
          {user.full_name}
          {user.class_name ? `, ${t('student_page.class', { name: user.class_name })}` : ''}
        </p>
        <Link to="/doi-mat-khau">{t('header.change_password')}</Link>
      </div>

      {error ? <p className="kq-error" role="alert">{error}</p> : null}

      <h2>{t('student_page.exams')}</h2>
      {exams && exams.length === 0 ? <p>{t('student_page.no_exams')}</p> : null}
      {exams && exams.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>{t('management_page.gradebook.exam_title')}</th>
              <th>{t('management_page.gradebook.exam_date')}</th>
              <th>{t('management_page.scores.table_head_score')}</th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam.id}>
                <td>
                  {exam.title}
                  {exam.note ? <span className="kq-note">{exam.note}</span> : null}
                </td>
                <td>{formatDate(exam.exam_date)}</td>
                <td className="kq-score">{formatNumber(exam.score)}<small>/{formatNumber(exam.max_score)}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <h2>{t('student_page.games')}</h2>
      {games && games.length === 0 ? (
        <p>{t('student_page.no_games')} <Link to="/bai-tap">{t('header.sub_learn_games')}</Link></p>
      ) : null}
      {games && games.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>{t('management_page.scores.table_head_game')}</th>
              <th>{t('management_page.scores.table_head_time')}</th>
              <th>{t('management_page.scores.table_head_score')}</th>
            </tr>
          </thead>
          <tbody>
            {games.map((game, index) => (
              <tr key={`${game.game_id}-${game.completed_at}-${index}`}>
                <td>{gameTitle(game.game_id)}</td>
                <td>{formatDate(game.completed_at)}</td>
                <td className="kq-score">{game.score}<small>/100</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </section>
  );
}
