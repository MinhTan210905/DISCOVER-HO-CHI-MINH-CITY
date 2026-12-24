-- Bảng gốc của dự án. Bạn không cần chạy tay file này:
--   cd server
--   npm run db:migrate      -> tạo bảng gốc, rồi chạy lần lượt các file trong database/migrations
--   npm run admin:create    -> tạo tài khoản quản trị, mật khẩu ngẫu nhiên in ra một lần
--   npm run db:seed-demo    -> (tùy chọn) thêm trường, giáo viên, học sinh và điểm mẫu
--
-- File này không còn chứa tài khoản hay mật khẩu nào, vì repo công khai ai cũng đọc được.

-- 1) Tạo Database
CREATE DATABASE IF NOT EXISTS khampha_tphcm
    DEFAULT CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE khampha_tphcm;

-- 2) Bảng users (lưu tất cả loại tài khoản)
CREATE TABLE IF NOT EXISTS users (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(120) NOT NULL,
        role ENUM('admin', 'school', 'teacher', 'student') NOT NULL,
        parent_id INT UNSIGNED DEFAULT NULL,
        school_id INT UNSIGNED DEFAULT NULL,
        class_name VARCHAR(50) DEFAULT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT fk_users_parent
            FOREIGN KEY (parent_id)
            REFERENCES users(id)
            ON DELETE SET NULL,

        CONSTRAINT fk_users_school
            FOREIGN KEY (school_id)
            REFERENCES users(id)
            ON DELETE SET NULL,

        INDEX idx_users_role (role),
        INDEX idx_users_parent (parent_id),
        INDEX idx_users_school (school_id)
) ENGINE=InnoDB;

-- 3) Bảng game_scores (lưu điểm học sinh)
CREATE TABLE IF NOT EXISTS game_scores (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL,
        game_id VARCHAR(50) NOT NULL,
        score INT NOT NULL,
        attempts INT NOT NULL DEFAULT 1,
        completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_scores_user
            FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        CHECK (score >= 0),
        CHECK (attempts >= 1),

        INDEX idx_scores_user (user_id),
        INDEX idx_scores_game (game_id),
        INDEX idx_scores_completed_at (completed_at),
        INDEX idx_scores_user_game (user_id, game_id)
) ENGINE=InnoDB;

-- 3.1) Bảng classes (quản lí lớp theo trường)
CREATE TABLE IF NOT EXISTS classes (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        school_id INT UNSIGNED NOT NULL,
        class_name VARCHAR(50) NOT NULL,
        teacher_id INT UNSIGNED DEFAULT NULL,
        approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
        created_by INT UNSIGNED NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

        CONSTRAINT fk_classes_school
            FOREIGN KEY (school_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        CONSTRAINT fk_classes_teacher
            FOREIGN KEY (teacher_id)
            REFERENCES users(id)
            ON DELETE SET NULL,

        CONSTRAINT fk_classes_creator
            FOREIGN KEY (created_by)
            REFERENCES users(id)
            ON DELETE CASCADE,

        UNIQUE KEY uq_school_class (school_id, class_name),
        INDEX idx_classes_teacher (teacher_id),
        INDEX idx_classes_status (approval_status)
) ENGINE=InnoDB;

-- 3.2) Bảng yêu cầu chuyển/rời lớp (nhà trường duyệt)
CREATE TABLE IF NOT EXISTS class_transfer_requests (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        class_id INT UNSIGNED NOT NULL,
        school_id INT UNSIGNED NOT NULL,
        requested_by_teacher_id INT UNSIGNED NOT NULL,
        target_teacher_id INT UNSIGNED DEFAULT NULL,
        action ENUM('transfer', 'unassign') NOT NULL,
        status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
        note VARCHAR(255) DEFAULT NULL,
        review_note VARCHAR(255) DEFAULT NULL,
        reviewed_by INT UNSIGNED DEFAULT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        reviewed_at TIMESTAMP NULL DEFAULT NULL,

        CONSTRAINT fk_transfer_class
            FOREIGN KEY (class_id)
            REFERENCES classes(id)
            ON DELETE CASCADE,

        CONSTRAINT fk_transfer_school
            FOREIGN KEY (school_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        CONSTRAINT fk_transfer_requester
            FOREIGN KEY (requested_by_teacher_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        CONSTRAINT fk_transfer_target_teacher
            FOREIGN KEY (target_teacher_id)
            REFERENCES users(id)
            ON DELETE SET NULL,

        CONSTRAINT fk_transfer_reviewer
            FOREIGN KEY (reviewed_by)
            REFERENCES users(id)
            ON DELETE SET NULL,

        INDEX idx_transfer_school_status (school_id, status),
        INDEX idx_transfer_requester (requested_by_teacher_id)
) ENGINE=InnoDB;
