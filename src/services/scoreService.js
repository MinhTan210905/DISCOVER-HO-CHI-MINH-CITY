import { apiRequest } from './api';

let canSaveScores = false;

/** AuthContext gọi hàm này mỗi khi người dùng thay đổi. Chỉ tài khoản học sinh mới lưu điểm. */
export function setScoreOwner(user) {
  canSaveScores = user?.role === 'student' && !user.must_change_password;
}

/**
 * Trò chơi gọi hàm này đúng một lần khi hết một lượt.
 * Chỉ gửi số câu đúng, điểm do server tính. Khách chưa đăng nhập vẫn chơi bình thường, không lưu.
 */
export function reportGameResult(gameId, correct) {
  if (!canSaveScores) return;
  apiRequest('/api/scores', { method: 'POST', body: { game_id: gameId, correct } }).catch((err) => {
    console.warn('Không lưu được điểm trò chơi:', err.code || err.message);
  });
}
