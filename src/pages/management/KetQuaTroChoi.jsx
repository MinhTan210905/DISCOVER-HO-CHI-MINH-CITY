import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ALL_GAME_IDS, formatTime, toGameLabel } from './dinhDang';

/** Lấy tên (chữ cuối) để sắp xếp theo bảng chữ cái tiếng Việt */
const lastName = (fullName) => (fullName || '').trim().split(/\s+/).pop().toLowerCase();

const classNamesOf = (rows) => [...new Set(rows.map((row) => row.class_name).filter(Boolean))].sort();

function BoLoc({ classNames, className, onClass, gameId, onGame }) {
  const { t } = useTranslation();
  return (
    <div className="ql-filter-bar">
      {classNames.length > 0 ? (
        <>
          <label htmlFor="ql-filter-class">{t('management_page.scores.filter_class')}</label>
          <select id="ql-filter-class" value={className} onChange={(event) => onClass(event.target.value)}>
            <option value="">{t('management_page.scores.filter_class_all')}</option>
            {classNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </>
      ) : null}
      {onGame ? (
        <>
          <label htmlFor="ql-filter-game">{t('management_page.scores.filter_game')}</label>
          <select id="ql-filter-game" value={gameId} onChange={(event) => onGame(event.target.value)}>
            <option value="">{t('management_page.scores.filter_game_all')}</option>
            {ALL_GAME_IDS.map((id) => <option key={id} value={id}>{toGameLabel(id, t)}</option>)}
          </select>
        </>
      ) : null}
    </div>
  );
}

/** Admin và trường: các lượt chơi gần đây */
export function LuotChoiGanDay({ scores, loading }) {
  const { t, i18n } = useTranslation();
  const [className, setClassName] = useState('');
  const [gameId, setGameId] = useState('');

  if (loading && scores.length === 0) return <p className="ql-empty">{t('management_page.scores.loading_scores')}</p>;
  const shown = scores.filter((row) => (!className || row.class_name === className) && (!gameId || row.game_id === gameId));

  return (
    <>
      <BoLoc classNames={classNamesOf(scores)} className={className} onClass={setClassName} gameId={gameId} onGame={setGameId} />
      {shown.length === 0 ? <p className="ql-empty">{t('management_page.scores.no_score_data')}</p> : (
        <div className="ql-table-wrap">
          <table>
            <thead>
              <tr>
                {['student', 'class', 'game', 'score', 'time'].map((key) => <th key={key}>{t(`management_page.scores.table_head_${key}`)}</th>)}
              </tr>
            </thead>
            <tbody>
              {shown.map((row, index) => (
                <tr key={index}>
                  <td>{row.full_name || '-'}</td>
                  <td>{row.class_name || '-'}</td>
                  <td>{toGameLabel(row.game_id, t)}</td>
                  <td>{row.score}</td>
                  <td>{formatTime(row.completed_at, i18n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function bestOf(student, gameId) {
  const plays = student.scores.filter((play) => play.game_id === gameId);
  if (plays.length === 0) return null;
  return {
    best: Math.max(...plays.map((play) => play.score)),
    attempts: plays.reduce((sum, play) => sum + play.attempts, 0),
    last: plays.map((play) => play.completed_at).sort().pop(),
  };
}

/** Giáo viên: điểm trò chơi của từng em, xem theo lớp hoặc theo lịch sử chơi */
export function KetQuaCuaLop({ students, loading }) {
  const { t, i18n } = useTranslation();
  const [view, setView] = useState('class'); // 'class' | 'history'
  const [className, setClassName] = useState('');
  const [gameId, setGameId] = useState('');
  const [openStudentId, setOpenStudentId] = useState(null);

  const shown = useMemo(
    () =>
      students
        .filter((student) => !className || student.class_name === className)
        .sort((a, b) => lastName(a.full_name).localeCompare(lastName(b.full_name), 'vi')),
    [students, className]
  );
  const byClass = useMemo(() => {
    const groups = new Map();
    for (const student of shown) {
      const name = student.class_name || '';
      groups.set(name, [...(groups.get(name) ?? []), student]);
    }
    return [...groups].sort(([a], [b]) => a.localeCompare(b));
  }, [shown]);

  if (students.length === 0) {
    return <p className="ql-empty">{t(`management_page.scores.${loading ? 'loading_scores' : 'empty_students'}`)}</p>;
  }

  return (
    <>
      <div className="ql-score-tabs">
        {['class', 'history'].map((key) => (
          <button key={key} type="button" className="ql-score-tab" aria-pressed={view === key} onClick={() => setView(key)}>
            {t(`management_page.scores.tab_${key}`)}
          </button>
        ))}
      </div>

      <BoLoc
        classNames={classNamesOf(students)}
        className={className}
        onClass={setClassName}
        gameId={gameId}
        onGame={view === 'history' ? setGameId : null}
      />

      {view === 'class' ? byClass.map(([name, members]) => (
        <div className="ql-class-section" key={name}>
          <h3>
            {name ? t('management_page.gradebook.title', { name }) : t('management_page.scores.no_class')}
            <small>{t('management_page.scores.class_size', { count: members.length })}</small>
          </h3>
          <div className="ql-student-list">
            {members.map((student) => {
              const isOpen = openStudentId === student.id;
              const { scores } = student;
              return (
                <div className="ql-student" key={student.id}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpenStudentId(isOpen ? null : student.id)}>
                    <span className="ql-student-name">{student.full_name}</span>
                    <span className="ql-student-meta">
                      {t('management_page.scores.student_meta', { count: scores.length })}
                      {scores.length > 0 ? t('management_page.scores.student_meta_ext', {
                        best: Math.max(...scores.map((play) => play.score)),
                        avg: (scores.reduce((sum, play) => sum + play.score, 0) / scores.length).toFixed(1),
                      }) : ''}
                    </span>
                    <i className={`fa-solid fa-chevron-${isOpen ? 'up' : 'down'}`} aria-hidden="true"></i>
                  </button>

                  {isOpen ? (
                    <dl className="ql-game-list">
                      {ALL_GAME_IDS.map((id) => {
                        const result = bestOf(student, id);
                        return (
                          <div key={id}>
                            <dt>{toGameLabel(id, t)}</dt>
                            <dd>
                              {result ? (
                                <>
                                  <strong>{result.best}</strong>{' '}
                                  {t('management_page.scores.game_stats', { attempts: result.attempts, time: formatTime(result.last, i18n) })}
                                </>
                              ) : t('management_page.scores.game_not_played')}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )) : shown.map((student) => {
        const plays = student.scores.filter((play) => !gameId || play.game_id === gameId);
        return (
          <div className="ql-student-block" key={student.id}>
            <h3>{student.full_name}{student.class_name ? ` (${student.class_name})` : ''}</h3>
            {plays.length === 0 ? <p>{t('management_page.scores.empty_history')}</p> : (
              <div className="ql-table-wrap">
                <table>
                  <thead>
                    <tr>
                      {['game', 'score', 'time'].map((key) => <th key={key}>{t(`management_page.scores.table_head_${key}`)}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {plays.map((play, index) => (
                      <tr key={index}>
                        <td>{toGameLabel(play.game_id, t)}</td>
                        <td>{play.score}</td>
                        <td>{formatTime(play.completed_at, i18n)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
