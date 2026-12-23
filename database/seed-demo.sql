-- Dữ liệu mẫu để chạy thử. Chạy bằng: npm run db:seed-demo (trong thư mục server)
-- {{DEMO_PASSWORD_HASH}} được thay bằng mã băm của một mật khẩu ngẫu nhiên, in ra màn hình một lần.
-- Cần có tài khoản admin trước (npm run admin:create).

-- 5) Seed dữ liệu mẫu theo phân cấp

-- 5.1) Tạo 2 tài khoản school do admin quản lí
INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'school_hbt', '{{DEMO_PASSWORD_HASH}}', 'Trường Tiểu học Hai Bà Trưng', 'school', a.id, NULL, NULL, 1
FROM users a
WHERE a.id = {{ADMIN_ID}}
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    role = VALUES(role),
    parent_id = VALUES(parent_id),
    class_name = NULL,
    is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'school_ntt', '{{DEMO_PASSWORD_HASH}}', 'Trường Tiểu học Nguyễn Thái Học', 'school', a.id, NULL, NULL, 1
FROM users a
WHERE a.id = {{ADMIN_ID}}
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    role = VALUES(role),
    parent_id = VALUES(parent_id),
    class_name = NULL,
    is_active = 1;

-- School phải có school_id = chính ID của school
UPDATE users
SET school_id = id
WHERE role = 'school' AND username IN ('school_hbt', 'school_ntt');

-- 5.2) Tạo 4 tài khoản teacher (mỗi trường 2 giáo viên)
INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'gv_hbt_01', '{{DEMO_PASSWORD_HASH}}', 'Nguyễn Thị Ánh', 'teacher', s.id, s.id, NULL, 1
FROM users s
WHERE s.username = 'school_hbt'
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    role = VALUES(role),
    parent_id = VALUES(parent_id),
    school_id = VALUES(school_id),
    class_name = NULL,
    is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'gv_hbt_02', '{{DEMO_PASSWORD_HASH}}', 'Trần Minh Châu', 'teacher', s.id, s.id, NULL, 1
FROM users s
WHERE s.username = 'school_hbt'
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    role = VALUES(role),
    parent_id = VALUES(parent_id),
    school_id = VALUES(school_id),
    class_name = NULL,
    is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'gv_ntt_01', '{{DEMO_PASSWORD_HASH}}', 'Lê Quốc Bảo', 'teacher', s.id, s.id, NULL, 1
FROM users s
WHERE s.username = 'school_ntt'
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    role = VALUES(role),
    parent_id = VALUES(parent_id),
    school_id = VALUES(school_id),
    class_name = NULL,
    is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'gv_ntt_02', '{{DEMO_PASSWORD_HASH}}', 'Phạm Thu Hà', 'teacher', s.id, s.id, NULL, 1
FROM users s
WHERE s.username = 'school_ntt'
ON DUPLICATE KEY UPDATE
    full_name = VALUES(full_name),
    role = VALUES(role),
    parent_id = VALUES(parent_id),
    school_id = VALUES(school_id),
    class_name = NULL,
    is_active = 1;

-- 5.3) Tạo tài khoản student
-- Lớp 3A (Trường HBT, GV Nguyễn Thị Ánh) — 10 học sinh
INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_01', '{{DEMO_PASSWORD_HASH}}', 'Lê Gia Hân', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_02', '{{DEMO_PASSWORD_HASH}}', 'Võ Minh Khang', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_03', '{{DEMO_PASSWORD_HASH}}', 'Trần Bảo Ngọc', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_04', '{{DEMO_PASSWORD_HASH}}', 'Nguyễn Đức Anh', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_05', '{{DEMO_PASSWORD_HASH}}', 'Phạm Thị Mai', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_06', '{{DEMO_PASSWORD_HASH}}', 'Huỳnh Minh Tuấn', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_07', '{{DEMO_PASSWORD_HASH}}', 'Đỗ Thanh Tâm', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_08', '{{DEMO_PASSWORD_HASH}}', 'Bùi Hồng Nhung', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_09', '{{DEMO_PASSWORD_HASH}}', 'Lý Quốc Huy', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_3a_10', '{{DEMO_PASSWORD_HASH}}', 'Tạ Phương Linh', 'student', t.id, t.school_id, '3A', 1
FROM users t WHERE t.username = 'gv_hbt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

-- Lớp 4A (Trường HBT, GV Trần Minh Châu) — 2 học sinh
INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_4a_01', '{{DEMO_PASSWORD_HASH}}', 'Đặng Thu Uyên', 'student', t.id, t.school_id, '4A', 1
FROM users t WHERE t.username = 'gv_hbt_02'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_hbt_4a_02', '{{DEMO_PASSWORD_HASH}}', 'Ngô Quốc An', 'student', t.id, t.school_id, '4A', 1
FROM users t WHERE t.username = 'gv_hbt_02'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

-- Lớp 3B (Trường NTT, GV Lê Quốc Bảo) — 2 học sinh
INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_ntt_3b_01', '{{DEMO_PASSWORD_HASH}}', 'Trương Hoài Nam', 'student', t.id, t.school_id, '3B', 1
FROM users t WHERE t.username = 'gv_ntt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_ntt_3b_02', '{{DEMO_PASSWORD_HASH}}', 'Bùi Khánh Linh', 'student', t.id, t.school_id, '3B', 1
FROM users t WHERE t.username = 'gv_ntt_01'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

-- Lớp 4B (Trường NTT, GV Phạm Thu Hà) — 2 học sinh
INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_ntt_4b_01', '{{DEMO_PASSWORD_HASH}}', 'Phan Gia Bảo', 'student', t.id, t.school_id, '4B', 1
FROM users t WHERE t.username = 'gv_ntt_02'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

INSERT INTO users (username, password, full_name, role, parent_id, school_id, class_name, is_active)
SELECT 'hs_ntt_4b_02', '{{DEMO_PASSWORD_HASH}}', 'Lí Hoàng Yến', 'student', t.id, t.school_id, '4B', 1
FROM users t WHERE t.username = 'gv_ntt_02'
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), parent_id = VALUES(parent_id), school_id = VALUES(school_id), class_name = VALUES(class_name), is_active = 1;

-- 6) Đặt cùng một mật khẩu ngẫu nhiên cho mọi tài khoản mẫu
UPDATE users
SET password = '{{DEMO_PASSWORD_HASH}}', must_change_password = 0, token_version = token_version + 1
WHERE username IN (
    'school_hbt', 'school_ntt',
    'gv_hbt_01', 'gv_hbt_02', 'gv_ntt_01', 'gv_ntt_02',
    'hs_hbt_3a_01', 'hs_hbt_3a_02', 'hs_hbt_3a_03', 'hs_hbt_3a_04', 'hs_hbt_3a_05',
    'hs_hbt_3a_06', 'hs_hbt_3a_07', 'hs_hbt_3a_08', 'hs_hbt_3a_09', 'hs_hbt_3a_10',
    'hs_hbt_4a_01', 'hs_hbt_4a_02',
    'hs_ntt_3b_01', 'hs_ntt_3b_02', 'hs_ntt_4b_01', 'hs_ntt_4b_02'
);

-- ============================================================
-- 7) Seed classes (lớp học)
-- ============================================================

INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by)
SELECT s.id, '3A', t.id, 'approved', s.id
FROM users s JOIN users t ON t.username = 'gv_hbt_01'
WHERE s.username = 'school_hbt'
ON DUPLICATE KEY UPDATE teacher_id = VALUES(teacher_id), approval_status = 'approved';

INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by)
SELECT s.id, '4A', t.id, 'approved', s.id
FROM users s JOIN users t ON t.username = 'gv_hbt_02'
WHERE s.username = 'school_hbt'
ON DUPLICATE KEY UPDATE teacher_id = VALUES(teacher_id), approval_status = 'approved';

INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by)
SELECT s.id, '3B', t.id, 'approved', s.id
FROM users s JOIN users t ON t.username = 'gv_ntt_01'
WHERE s.username = 'school_ntt'
ON DUPLICATE KEY UPDATE teacher_id = VALUES(teacher_id), approval_status = 'approved';

INSERT INTO classes (school_id, class_name, teacher_id, approval_status, created_by)
SELECT s.id, '4B', t.id, 'approved', s.id
FROM users s JOIN users t ON t.username = 'gv_ntt_02'
WHERE s.username = 'school_ntt'
ON DUPLICATE KEY UPDATE teacher_id = VALUES(teacher_id), approval_status = 'approved';

-- ============================================================
-- 8) Seed điểm game cho 10 HS lớp 3A
-- Mỗi HS chơi 3-5 game, điểm 50-100, attempts 1-4
-- ============================================================

-- Xóa điểm cũ của các HS demo trước khi seed (tránh trùng)
DELETE gs FROM game_scores gs
JOIN users u ON gs.user_id = u.id
WHERE u.username LIKE 'hs_hbt_3a_%' OR u.username LIKE 'hs_hbt_4a_%'
   OR u.username LIKE 'hs_ntt_3b_%' OR u.username LIKE 'hs_ntt_4b_%';

-- HS 01: Lê Gia Hân (giỏi)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 95, 1, '2026-03-20 09:15:00' FROM users u WHERE u.username = 'hs_hbt_3a_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'di_tich', 88, 2, '2026-03-21 10:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dia_li_tu_nhien', 92, 1, '2026-03-22 14:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 90, 2, '2026-03-25 08:45:00' FROM users u WHERE u.username = 'hs_hbt_3a_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'vi_tri', 85, 1, '2026-04-01 11:20:00' FROM users u WHERE u.username = 'hs_hbt_3a_01';

-- HS 02: Võ Minh Khang (khá)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 78, 2, '2026-03-20 09:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_02';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dan_cu', 82, 1, '2026-03-22 10:15:00' FROM users u WHERE u.username = 'hs_hbt_3a_02';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'lang_nghe', 75, 3, '2026-03-24 15:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_02';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'kinh_te', 80, 2, '2026-03-28 09:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_02';

-- HS 03: Trần Bảo Ngọc (giỏi)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'di_tich', 98, 1, '2026-03-19 08:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_03';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'nhan_vat_lich_su', 94, 1, '2026-03-20 14:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_03';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 87, 2, '2026-03-23 10:45:00' FROM users u WHERE u.username = 'hs_hbt_3a_03';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 91, 1, '2026-03-29 09:15:00' FROM users u WHERE u.username = 'hs_hbt_3a_03';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'vi_tri', 89, 2, '2026-04-02 11:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_03';

-- HS 04: Nguyễn Đức Anh (trung bình)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 65, 3, '2026-03-21 09:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_04';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dia_li_tu_nhien', 58, 4, '2026-03-23 10:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_04';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dan_cu', 70, 2, '2026-03-27 14:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_04';

-- HS 05: Phạm Thị Mai (khá)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'lang_nghe', 83, 1, '2026-03-20 11:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_05';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 76, 2, '2026-03-22 15:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_05';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'kinh_te', 88, 1, '2026-03-26 09:45:00' FROM users u WHERE u.username = 'hs_hbt_3a_05';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'nhan_vat_lich_su', 79, 3, '2026-03-30 10:15:00' FROM users u WHERE u.username = 'hs_hbt_3a_05';

-- HS 06: Huỳnh Minh Tuấn (giỏi)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 100, 1, '2026-03-18 08:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_06';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'di_tich', 95, 1, '2026-03-20 09:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_06';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dia_li_tu_nhien', 97, 1, '2026-03-22 11:15:00' FROM users u WHERE u.username = 'hs_hbt_3a_06';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'vi_tri', 93, 2, '2026-03-25 14:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_06';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 96, 1, '2026-04-01 10:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_06';

-- HS 07: Đỗ Thanh Tâm (trung bình khá)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dan_cu', 72, 2, '2026-03-21 14:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_07';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'kinh_te', 68, 3, '2026-03-24 10:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_07';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 74, 2, '2026-03-28 09:15:00' FROM users u WHERE u.username = 'hs_hbt_3a_07';

-- HS 08: Bùi Hồng Nhung (khá giỏi)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'nhan_vat_lich_su', 86, 1, '2026-03-19 10:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_08';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 82, 2, '2026-03-21 15:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_08';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 90, 1, '2026-03-25 09:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_08';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'di_tich', 84, 2, '2026-03-29 11:45:00' FROM users u WHERE u.username = 'hs_hbt_3a_08';

-- HS 09: Lý Quốc Huy (trung bình)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 55, 4, '2026-03-22 09:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_09';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dia_li_tu_nhien', 62, 3, '2026-03-25 10:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_09';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'vi_tri', 58, 3, '2026-03-30 14:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_09';

-- HS 10: Tạ Phương Linh (khá)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'lang_nghe', 80, 1, '2026-03-20 10:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_10';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 77, 2, '2026-03-23 09:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_10';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 85, 1, '2026-03-27 11:00:00' FROM users u WHERE u.username = 'hs_hbt_3a_10';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'nhan_vat_lich_su', 73, 3, '2026-04-01 14:30:00' FROM users u WHERE u.username = 'hs_hbt_3a_10';

-- Điểm mẫu cho HS lớp 4A (2 bé)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 82, 1, '2026-03-22 09:00:00' FROM users u WHERE u.username = 'hs_hbt_4a_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'di_tich', 75, 2, '2026-03-25 10:30:00' FROM users u WHERE u.username = 'hs_hbt_4a_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 70, 2, '2026-03-23 09:15:00' FROM users u WHERE u.username = 'hs_hbt_4a_02';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'kinh_te', 88, 1, '2026-03-28 14:00:00' FROM users u WHERE u.username = 'hs_hbt_4a_02';

-- Điểm mẫu cho HS lớp 3B (2 bé)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'le_hoi', 90, 1, '2026-03-20 10:00:00' FROM users u WHERE u.username = 'hs_ntt_3b_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'nhan_vat_lich_su', 78, 2, '2026-03-24 11:30:00' FROM users u WHERE u.username = 'hs_ntt_3b_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'am_thuc', 85, 1, '2026-03-21 09:00:00' FROM users u WHERE u.username = 'hs_ntt_3b_02';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dia_li_tu_nhien', 72, 3, '2026-03-26 14:45:00' FROM users u WHERE u.username = 'hs_ntt_3b_02';

-- Điểm mẫu cho HS lớp 4B (2 bé)
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'vi_tri', 88, 1, '2026-03-22 08:30:00' FROM users u WHERE u.username = 'hs_ntt_4b_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'dan_cu', 76, 2, '2026-03-25 10:00:00' FROM users u WHERE u.username = 'hs_ntt_4b_01';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'lang_nghe', 81, 1, '2026-03-23 11:15:00' FROM users u WHERE u.username = 'hs_ntt_4b_02';
INSERT INTO game_scores (user_id, game_id, score, attempts, completed_at)
SELECT u.id, 'kinh_te', 67, 3, '2026-03-28 15:00:00' FROM users u WHERE u.username = 'hs_ntt_4b_02';

-- ============================================================
-- 9) Xếp học sinh mẫu vào lớp
-- ============================================================

UPDATE users s
JOIN classes c ON c.school_id = s.school_id AND c.class_name = s.class_name
SET s.class_id = c.id, s.class_name = NULL
WHERE s.role = 'student' AND (s.username LIKE 'hs\_hbt\_%' OR s.username LIKE 'hs\_ntt\_%');

-- ============================================================
-- 10) Bài kiểm tra và điểm mẫu cho lớp 3A
-- ============================================================

DELETE e FROM exams e
JOIN classes c ON c.id = e.class_id
JOIN users t ON t.id = c.teacher_id
WHERE t.username = 'gv_hbt_01' AND e.title IN ('Kiểm tra giữa kì: Địa lí TP.HCM', 'Kiểm tra 15 phút: Di tích lịch sử');

INSERT INTO exams (class_id, title, exam_date, max_score, created_by)
SELECT c.id, 'Kiểm tra giữa kì: Địa lí TP.HCM', '2026-03-27', 10, t.id
FROM classes c JOIN users t ON t.id = c.teacher_id
WHERE t.username = 'gv_hbt_01' AND c.class_name = '3A';

INSERT INTO exams (class_id, title, exam_date, max_score, created_by)
SELECT c.id, 'Kiểm tra 15 phút: Di tích lịch sử', '2026-04-03', 10, t.id
FROM classes c JOIN users t ON t.id = c.teacher_id
WHERE t.username = 'gv_hbt_01' AND c.class_name = '3A';

-- Điểm giữa kì: đủ 10 em
INSERT INTO exam_scores (exam_id, student_id, score, graded_by)
SELECT e.id, s.id, ELT(CAST(RIGHT(s.username, 2) AS UNSIGNED), 9, 7.5, 9.5, 6, 8, 10, 7, 8.5, 6.5, 9), e.created_by
FROM exams e JOIN users s ON s.class_id = e.class_id
WHERE e.title = 'Kiểm tra giữa kì: Địa lí TP.HCM' AND s.username LIKE 'hs\_hbt\_3a\_%';

-- Điểm 15 phút: hai em cuối chưa có điểm
INSERT INTO exam_scores (exam_id, student_id, score, graded_by)
SELECT e.id, s.id, ELT(CAST(RIGHT(s.username, 2) AS UNSIGNED), 8.5, 8, 10, 5.5, 7.5, 9.5, 6, 9), e.created_by
FROM exams e JOIN users s ON s.class_id = e.class_id
WHERE e.title = 'Kiểm tra 15 phút: Di tích lịch sử' AND s.username LIKE 'hs\_hbt\_3a\_%'
  AND CAST(RIGHT(s.username, 2) AS UNSIGNED) <= 8;
