-- Nâng cấp 001: học sinh gắn thật với lớp, sổ điểm bài kiểm tra, và các cột phục vụ bảo mật.
-- Chỉ thêm bảng, thêm cột và điền dữ liệu. Không xóa tài khoản, lớp hay điểm nào.
-- Chạy bằng: npm run db:migrate (trong thư mục server). Mỗi file chỉ chạy một lần.

-- 1) Tài khoản
ALTER TABLE users ADD COLUMN class_id INT UNSIGNED DEFAULT NULL AFTER school_id;
ALTER TABLE users ADD COLUMN token_version INT UNSIGNED NOT NULL DEFAULT 0 AFTER is_active;
ALTER TABLE users ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0 AFTER token_version;
ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP NULL DEFAULT NULL AFTER must_change_password;
ALTER TABLE users ADD INDEX idx_users_class (class_id);
ALTER TABLE users ADD CONSTRAINT fk_users_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL;

-- 2) Lớp: trước đây xóa tài khoản người tạo lớp thì lớp bị xóa theo. Giờ lớp ở lại, chỉ mất tên người tạo.
ALTER TABLE classes DROP FOREIGN KEY fk_classes_creator;
ALTER TABLE classes MODIFY created_by INT UNSIGNED DEFAULT NULL;
ALTER TABLE classes ADD CONSTRAINT fk_classes_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;

-- 3) Bài kiểm tra của lớp
CREATE TABLE IF NOT EXISTS exams (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        class_id INT UNSIGNED NOT NULL,
        title VARCHAR(150) NOT NULL,
        exam_date DATE NOT NULL,
        max_score DECIMAL(5,2) NOT NULL DEFAULT 10,
        created_by INT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        -- RESTRICT: lớp còn bài kiểm tra thì database không cho xóa lớp
        CONSTRAINT fk_exams_class
            FOREIGN KEY (class_id)
            REFERENCES classes(id)
            ON DELETE RESTRICT,

        CONSTRAINT fk_exams_creator
            FOREIGN KEY (created_by)
            REFERENCES users(id)
            ON DELETE SET NULL,

        CONSTRAINT chk_exams_max CHECK (max_score > 0),

        INDEX idx_exams_class_date (class_id, exam_date)
) ENGINE=InnoDB;

-- 4) Điểm: mỗi em có tối đa một điểm cho mỗi bài, do khóa chính (exam_id, student_id) đảm bảo
CREATE TABLE IF NOT EXISTS exam_scores (
        exam_id INT UNSIGNED NOT NULL,
        student_id INT UNSIGNED NOT NULL,
        score DECIMAL(5,2) NOT NULL,
        note VARCHAR(255) DEFAULT NULL,
        graded_by INT UNSIGNED DEFAULT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        PRIMARY KEY (exam_id, student_id),

        CONSTRAINT fk_exam_scores_exam
            FOREIGN KEY (exam_id)
            REFERENCES exams(id)
            ON DELETE CASCADE,

        -- RESTRICT: em đã có điểm thì không xóa được tài khoản, chỉ khóa
        CONSTRAINT fk_exam_scores_student
            FOREIGN KEY (student_id)
            REFERENCES users(id)
            ON DELETE RESTRICT,

        CONSTRAINT fk_exam_scores_grader
            FOREIGN KEY (graded_by)
            REFERENCES users(id)
            ON DELETE SET NULL,

        CONSTRAINT chk_exam_scores CHECK (score >= 0),

        INDEX idx_exam_scores_student (student_id)
) ENGINE=InnoDB;

-- 5) Nhật kí: ai làm gì, lúc nào
CREATE TABLE IF NOT EXISTS audit_log (
        id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        actor_id INT UNSIGNED DEFAULT NULL,
        action VARCHAR(50) NOT NULL,
        target_type VARCHAR(20) NOT NULL,
        target_id INT UNSIGNED DEFAULT NULL,
        detail TEXT DEFAULT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_audit_actor
            FOREIGN KEY (actor_id)
            REFERENCES users(id)
            ON DELETE SET NULL,

        INDEX idx_audit_target (target_type, target_id),
        INDEX idx_audit_time (created_at)
) ENGINE=InnoDB;

-- 6) Gắn học sinh đang có vào lớp thật. Chỉ gắn khi tên lớp khớp VÀ lớp do đúng giáo viên của em phụ trách,
--    để không ai tự nhiên thấy được học sinh của người khác. Em còn lại nằm ở mục "Chưa xếp lớp".
UPDATE users s
JOIN classes c
  ON c.school_id = s.school_id
 AND c.class_name = UPPER(TRIM(s.class_name))
 AND c.teacher_id = s.parent_id
 AND c.approval_status = 'approved'
SET s.class_id = c.id
WHERE s.role = 'student' AND s.class_id IS NULL;

-- 7) Tài khoản nào còn dùng mật khẩu mẫu từng công khai trên GitHub thì phải đổi ở lần đăng nhập tới
UPDATE users
SET must_change_password = 1
WHERE password = '$2b$10$rsvaHukZpRAfO15Ba9FcdODaDwVXCaZunOY.Vm8KXc7gNW77uzZAq';
