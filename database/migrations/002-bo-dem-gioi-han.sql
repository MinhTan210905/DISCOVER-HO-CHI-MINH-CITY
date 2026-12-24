-- Nâng cấp 002: bộ đếm giới hạn (đăng nhập sai, đổi mật khẩu, gửi điểm, hỏi trợ lí ảo) nằm trong database,
-- để server chạy trên Vercel, nơi có nhiều bản chạy cùng lúc, vẫn đếm chung một con số.
-- bucket là bản băm của địa chỉ mạng và tên đăng nhập, không đọc ngược lại được.

CREATE TABLE IF NOT EXISTS rate_limits (
        bucket CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
        hits INT UNSIGNED NOT NULL,
        expires_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

        INDEX idx_rate_limits_expires (expires_at)
) ENGINE=InnoDB;
