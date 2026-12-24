-- Tài khoản MySQL ít quyền cho web chạy hằng ngày (nên dùng khi đưa lên mạng).
-- Tài khoản này đọc và ghi được dữ liệu, nhưng không xóa bảng, không sửa cấu trúc
-- và không thấy database khác trên cùng máy chủ.
--
-- Cách dùng: đổi mật khẩu ở dưới, chạy file này bằng tài khoản quản trị MySQL, rồi trong server/.env
-- đặt DB_USER=khampha_web, còn tài khoản quản trị thì đặt ở DB_ADMIN_USER và DB_ADMIN_PASS
-- (chỉ các lệnh db:migrate, db:seed-demo và npm test dùng đến).
-- Nếu web và MySQL ở hai máy khác nhau, thay 'localhost' bằng địa chỉ máy chạy web.

CREATE USER 'khampha_web'@'localhost' IDENTIFIED BY 'DOI_MAT_KHAU_NAY_TRUOC_KHI_CHAY';

GRANT SELECT, INSERT, UPDATE, DELETE ON khampha_tphcm.* TO 'khampha_web'@'localhost';
