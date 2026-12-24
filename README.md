<h1 align="center">
  🇻🇳 KHÁM PHÁ TP.HCM (Thành Phố Em Yêu)<br>
  🇬🇧 DISCOVER HO CHI MINH CITY
</h1>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/AI_Gemini-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white" alt="Gemini" />
</p>

<p align="center">
  <b>🔗 <a href="https://thanh-pho-em-yeu.vercel.app/">thanh-pho-em-yeu.vercel.app</a></b>
</p>

<table>
  <tr>
    <td><img src="docs/anh/vi-tri.jpg" alt="Trang Vị trí / Location page" /></td>
    <td><img src="docs/anh/tim-kiem.jpg" alt="Trang tìm kiếm / Search page" /></td>
  </tr>
  <tr>
    <td><img src="docs/anh/tro-choi.jpg" alt="Trò chơi ôn tập / Review games" /></td>
    <td><img src="docs/anh/phan-loai-di-tich.jpg" alt="Trò Phân loại di tích / Relic sorting game" /></td>
  </tr>
  <tr>
    <td><img src="docs/anh/dang-nhap.jpg" alt="Trang đăng nhập / Login page" /></td>
    <td><img src="docs/anh/ket-qua.jpg" alt="Kết quả của em, dữ liệu mẫu / A student's results, sample data" /></td>
  </tr>
</table>

---

## 🌍 Table of Contents / Mục lục
- [🇻🇳 Tiếng Việt](#-tiếng-việt-vietnamese)
  - [1. Tổng quan dự án](#1-tổng-quan-dự-án)
  - [2. Kiến trúc hệ thống](#2-kiến-trúc-hệ-thống)
  - [3. Tính năng cốt lõi](#3-tính-năng-cốt-lõi)
  - [4. Hệ sinh thái Trò chơi (Gamification)](#4-hệ-sinh-thái-trò-chơi-gamification)
  - [5. Hướng dẫn triển khai](#5-hướng-dẫn-triển-khai)
- [🇬🇧 English](#-english)
  - [1. Project Overview](#1-project-overview)
  - [2. System Architecture](#2-system-architecture)
  - [3. Core Features](#3-core-features)
  - [4. Gamification Ecosystem](#4-gamification-ecosystem)
  - [5. Deployment Guide](#5-deployment-guide)

---

## 🇻🇳 Tiếng Việt (Vietnamese)

### 1. Tổng quan dự án
**"Khám Phá TP.HCM"** là một nền tảng giáo dục điện tử (E-Learning Platform) hiện đại, được thiết kế và phát triển với mục tiêu phục vụ **Nghiên cứu Khoa học (NCKH) trong lĩnh vực Giáo dục**. Dự án áp dụng phương pháp **Học tập qua Trò chơi (Gamification)** và tích hợp **Trí tuệ nhân tạo (AI)** để tạo ra một môi trường tương tác sinh động, giúp học sinh tiểu học tiếp thu kiến thức về Địa lí, Lịch sử và Văn hóa Thành phố Hồ Chí Minh một cách tự nhiên và hiệu quả nhất.

### 2. Kiến trúc hệ thống
Dự án được thiết kế theo mô hình **Client-Server** chặt chẽ, đảm bảo tính bảo mật, hiệu suất và khả năng mở rộng:
- **Frontend (Client)**: Xây dựng bằng `ReactJS` và `Vite`, kiến trúc Component-based, hỗ trợ đa ngôn ngữ (i18n) và Responsive Design tối ưu cho mọi thiết bị.
- **Backend (Server)**: Phát triển với `Node.js` và `Express.js`, cung cấp hệ thống RESTful APIs chuẩn mực, xử lý logic nghiệp vụ và quản lý kết nối cơ sở dữ liệu.
- **Cơ sở dữ liệu (Database)**: Sử dụng `MySQL` (Relational Database) để lưu trữ cấu trúc dữ liệu người dùng, điểm số và quản lý phân quyền bảo mật cao.
- **Bảo mật (Security)**: Phiên đăng nhập là `JSON Web Token (JWT)` nằm trong cookie `HttpOnly`, vai trò và quyền luôn đọc lại từ database. Mật khẩu được băm một chiều bằng `Bcrypt`. Có giới hạn số lần đăng nhập sai, chống CSRF và nhật kí sửa điểm. Quy tắc phân quyền nằm ở `server/lib/permissions.js`.

### 3. Tính năng cốt lõi
- 📚 **Tri thức số hóa đa chiều**: Phân loại kiến thức khoa học thành các Hub bài bản: **Địa lí** (Vị trí, Kinh tế, Tự nhiên, Dân cư), **Lịch sử** (Di tích, Nhân vật), **Văn hóa** (Ẩm thực, Làng nghề, Lễ hội).
- 🤖 **Trợ lý ảo AI (Gemini Agent)**: Chatbot tích hợp API của Google Gemini, được tinh chỉnh (prompt engineering) với Cơ sở tri thức (Knowledge Base) chuyên sâu về TP.HCM, hoạt động như một chuyên gia bản địa giải đáp thắc mắc 24/7. Khi chưa đặt khóa Gemini, trợ lí trả lời bằng nội dung có sẵn trong web.
- 👨‍🏫 **Hệ thống Quản lý Học tập (LMS)**: Quản lý, thống kê và theo dõi tiến độ học tập (Learning Analytics) với hệ thống phân quyền 4 cấp độ (Quản trị viên, Nhà trường, Giáo viên, Học sinh). Giáo viên thêm cả lớp từ file Excel, nhập điểm, tải sổ điểm ra Excel. Học sinh có trang riêng để xem điểm kiểm tra và chín trò chơi đã chơi tới đâu.
- 🔎 **Tìm kiếm trong bài học**: Gõ tên nhân vật, di tích, món ăn, lễ hội (có dấu hay không dấu) để tới đúng mục trong bài.
- 🌦️ **Nền theo giờ và thời tiết thật**: Trang đăng nhập và trang quản lí vẽ sông Sài Gòn theo giờ trên máy và thời tiết ở TP.HCM lúc đó. Thời tiết lấy từ bản tin quan trắc METAR của sân bay Tân Sơn Nhất, do [Aviation Weather Center (NOAA)](https://aviationweather.gov/) phát.

### 4. Hệ sinh thái Trò chơi (Gamification)
Tích hợp **9 Mini-games** giáo dục được lập trình mô phỏng các tương tác vật lý và logic:
1. **Đuổi Hình Bắt Chữ** (Văn hóa/Ẩm thực) - *React State & Logic*
2. **Phân Loại Di Tích** (Lịch sử) - *Drag & Drop Algorithm*
3. **Túi Mù Bí Ẩn** (Địa lí/Tự nhiên) - *Randomization Logic*
4. **Kết Nối Làng Nghề** (Văn hóa) - *Matching Mechanics*
5. **Dấu Ấn Lễ Hội** (Văn hóa) - *Array Mapping & Filtering*
6. **Giải Mã Bí Ẩn** (Lịch sử) - *String Manipulation*
7. **Quán Ăn Hạnh Phúc** (Địa lí/Dân cư) - *UI/UX Interaction*
8. **Truy Tìm Ô Chữ** (Địa lí/Kinh tế) - *2D Matrix Search*
9. **Cuộc Phiêu Lưu Của Táo Đỏ** (Địa lí/Vị trí) - *Step-based Assessment*

### 5. Hướng dẫn triển khai

**Bước 1: Clone dự án & Cài đặt thư viện**
```bash
git clone https://github.com/MinhTan210905/DISCOVER-HO-CHI-MINH-CITY.git
cd DISCOVER-HO-CHI-MINH-CITY

# Cài đặt Frontend
npm install

# Cài đặt Backend
cd server
npm install
```

**Bước 2: Cấu hình môi trường (.env)**
- Tại thư mục `server/`, chép `.env.example` thành `.env` rồi điền thông số MySQL. `JWT_SECRET` là bắt buộc, server không chạy nếu thiếu. Tạo bằng lệnh:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```
- Muốn dùng trợ lí ảo thì điền thêm `GEMINI_API_KEY` trong `server/.env`. Frontend không cần khóa nào.

**Bước 3: Tạo hoặc nâng cấp database** (cần Node.js 22 trở lên)
```bash
cd server
npm run db:migrate      # tạo bảng, hoặc nâng cấp database cũ mà giữ nguyên dữ liệu
npm run admin:create    # tạo tài khoản quản trị, mật khẩu tạm in ra một lần
npm run db:seed-demo    # tùy chọn: thêm trường, giáo viên, học sinh và điểm mẫu
npm test                # tùy chọn: kiểm tra đăng nhập, phân quyền và điểm
```
Tài khoản tạo theo từng cấp: quản trị viên cấp cho trường, trường tạo cho giáo viên, giáo viên tạo cho học sinh của lớp mình dạy. Mỗi cấp đều có thể thêm cả danh sách bằng file Excel (.xlsx), chỉ cần cột họ và tên.

Khi đưa lên mạng, nên cho web dùng một tài khoản MySQL ít quyền: xem `database/create-app-user.sql`.

**Bước 4: Khởi chạy hệ thống**
Khởi động đồng thời cả 2 terminal:
```bash
# Terminal 1: Khởi động Backend (Port 5000)
cd server
npm run dev

# Terminal 2: Khởi động Frontend (Port 5173)
cd DISCOVER-HO-CHI-MINH-CITY
npm run dev
```
Truy cập ứng dụng tại: `http://localhost:5173`

**Đưa lên mạng (web và server cùng nằm trên Vercel, database ở TiDB Cloud)**

Vercel chạy server trong thư mục `server/` qua file `api/index.js`. Database dùng gói Starter miễn phí của TiDB Cloud, vì TiDB nói cùng ngôn ngữ với MySQL nên code không phải đổi.

1. Trên TiDB Cloud, tạo một instance gói **Starter** ở vùng **Singapore**, cùng nơi với server (`regions` trong `vercel.json`).
2. Trên Vercel, mở **Marketplace**, chọn **TiDB Cloud** và nối instance đó với dự án. Vercel tự điền các biến `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`.
3. Muốn dùng trợ lí ảo thì thêm `GEMINI_API_KEY` ở **Settings > Environment Variables**, môi trường **Production**.

Dùng nơi khác có MySQL 8 thì thay bước 1 và 2 bằng biến `DATABASE_URL` dạng `mysql://tên:mật-khẩu@máy-chủ:cổng/database`. Nơi đó dùng CA riêng thì thêm `DB_SSL_CA`, là nội dung file `ca.pem`.

Không cần đặt `NODE_ENV`, `CORS_ORIGIN` hay biến nào bắt đầu bằng `VITE_`. Khóa kí phiên đăng nhập tự sinh từ mật khẩu database, muốn dùng khóa riêng thì thêm `JWT_SECRET`. Dữ liệu nằm ở database tên khác thì thêm `DB_NAME`.

Mỗi lần nhánh `main` có code mới, Vercel tự nâng cấp database rồi mới đưa web lên. Nếu thiếu biến hoặc database không trả lời, lần đưa lên bị hủy và web cũ vẫn chạy. Lý do nằm trong Build Logs.

Cũng trong bước đó, tài khoản nào còn dùng mật khẩu mẫu của bản cũ sẽ bị đổi mật khẩu. Mật khẩu tạm của tài khoản quản trị in trong Build Logs một lần, chỉ người vào được dự án Vercel mới xem được, và web bắt đổi ở lần đăng nhập đầu.

Quên mật khẩu quản trị thì thêm biến `ADMIN_RESET` (môi trường **Production**) với một giá trị chưa dùng, ví dụ ngày hôm đó, rồi đưa web lên lại. Mật khẩu tạm mới nằm trong Build Logs. Mỗi giá trị chỉ có tác dụng một lần.

Muốn có sẵn trường, lớp và điểm ảo để xem thử trên web thật thì thêm biến `DEMO_DATA` = `them` (môi trường **Production**) rồi đưa web lên lại. Mật khẩu chung của các tài khoản ảo nằm trong Build Logs. Đổi thành `xoa` rồi đưa lên lần nữa thì trường ảo và mọi thứ trong đó được xóa, trường thật không bị đụng tới.

---

## 🇬🇧 English

### 1. Project Overview
**"Discover Ho Chi Minh City"** is a modern, academic **E-Learning Platform** designed and developed for **Educational Scientific Research**. The project applies **Gamification** methodologies and integrates **Artificial Intelligence (AI)** to create a highly interactive learning environment. It assists elementary students in acquiring knowledge about the Geography, History, and Culture of Ho Chi Minh City intuitively and effectively.

### 2. System Architecture
The project follows a strict **Client-Server** model, ensuring high security, performance, and scalability:
- **Frontend (Client)**: Built with `ReactJS` and `Vite`, utilizing a Component-based architecture, multi-language support (i18n), and a responsive UI optimized for all devices.
- **Backend (Server)**: Developed using `Node.js` and `Express.js`, providing standard RESTful APIs, handling business logic, and managing database connections.
- **Database**: Employs `MySQL` (Relational Database) for structured storage of user data, grades, and highly secure role-based access control.
- **Security**: Sessions are `JSON Web Tokens (JWT)` kept in an `HttpOnly` cookie, and roles are read back from the database on every request. Passwords are one-way hashed with `Bcrypt`. Failed logins are rate limited, state-changing requests are checked against CSRF, and score changes are logged. The permission rules live in `server/lib/permissions.js`.

### 3. Core Features
- 📚 **Multidimensional Digital Knowledge Hub**: Scientifically categorizes knowledge into structured Hubs: **Geography** (Location, Economy, Nature, Population), **History** (Relics, Historical Figures), and **Culture** (Cuisine, Traditional Crafts, Festivals).
- 🤖 **AI Assistant (Gemini Agent)**: A Chatbot integrated with Google's Gemini API, customized via prompt engineering with a specialized Knowledge Base about HCMC. It acts as a local expert answering questions 24/7. Without a Gemini key, it answers from the lessons already on the site.
- 👨‍🏫 **Learning Management System (LMS)**: Tracks and manages learning progress (Learning Analytics) with a robust 4-tier Role-Based Access Control system (Admin, School, Teacher, Student). Teachers add a whole class from an Excel file, enter scores and download the gradebook as Excel. Students have their own page with test scores and their progress through the nine games.
- 🔎 **Search inside the lessons**: Type a person, relic, dish or festival, with or without Vietnamese accents, to jump to the right part of a lesson.
- 🌦️ **Backdrop that follows real time and weather**: The login and management pages draw the Saigon riverside for the time on the visitor's device and the current weather in Ho Chi Minh City. The weather comes from the METAR observations of Tan Son Nhat airport, distributed by the [Aviation Weather Center (NOAA)](https://aviationweather.gov/).

### 4. Gamification Ecosystem
Features **9 educational Mini-games** programmed to simulate various logical and physical interactions:
1. **Catchphrase** (Culture/Food) - *React State & Logic*
2. **Relic Sorting** (History) - *Drag & Drop Algorithm*
3. **Mystery Blind Box** (Geography/Nature) - *Randomization Logic*
4. **Craft Matching** (Culture) - *Matching Mechanics*
5. **Festival Decoder** (Culture) - *Array Mapping & Filtering*
6. **Historical Anagram** (History) - *String Manipulation*
7. **Happy Restaurant** (Geography/Population) - *UI/UX Interaction*
8. **Crossword Puzzle** (Geography/Economy) - *2D Matrix Search*
9. **Red Apple's Adventure** (Geography/Location) - *Step-based Assessment*

### 5. Deployment Guide

**Step 1: Clone the repository & Install dependencies**
```bash
git clone https://github.com/MinhTan210905/DISCOVER-HO-CHI-MINH-CITY.git
cd DISCOVER-HO-CHI-MINH-CITY

# Install Frontend
npm install

# Install Backend
cd server
npm install
```

**Step 2: Environment Configuration (.env)**
- In the `server/` directory, copy `.env.example` to `.env` and fill in the MySQL details. `JWT_SECRET` is required; the server will not start without it. Generate one with:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```
- To use the chatbot, also set `GEMINI_API_KEY` in `server/.env`. The frontend needs no key.

**Step 3: Create or upgrade the database** (Node.js 22 or later)
```bash
cd server
npm run db:migrate      # creates the tables, or upgrades an existing database and keeps its data
npm run admin:create    # creates the admin account and prints a temporary password once
npm run db:seed-demo    # optional: sample schools, teachers, students and scores
npm test                # optional: checks login, permissions and scores
```
Accounts are created level by level: the admin creates schools, schools create teachers, and teachers create students in the classes they teach. Each level can also add a whole list from an Excel (.xlsx) file; only a full name column is needed.

In production, run the web server with a low-privilege MySQL user: see `database/create-app-user.sql`.

**Step 4: Run the application**
Start both servers in separate terminals:
```bash
# Terminal 1: Start Backend (Port 5000)
cd server
npm run dev

# Terminal 2: Start Frontend (Port 5173)
cd DISCOVER-HO-CHI-MINH-CITY
npm run dev
```
Access the application at: `http://localhost:5173`

**Deploying (web and server both on Vercel, database on TiDB Cloud)**

Vercel runs the code in `server/` through `api/index.js`. Create a free Starter instance on TiDB Cloud in Singapore, the same region as the server (`regions` in `vercel.json`), then connect it to the project from the **TiDB Cloud** page of the Vercel Marketplace, which fills in the `TIDB_*` variables. For any other MySQL 8 host, set `DATABASE_URL` instead, plus `DB_SSL_CA` if the host uses its own CA. `GEMINI_API_KEY` is optional. Do not set `NODE_ENV`. The session signing key is derived from the database password unless you add your own `JWT_SECRET`. Add `DB_NAME` if your data lives in a differently named database.

Each deployment of `main` upgrades the database first. If a variable is missing or the database does not answer, the deployment is cancelled and the previous version stays online. The reason is in the Build Logs. The same step changes the password of any account that still uses the old sample password, and prints a one-time password for the admin account in the Build Logs.

If the admin password is lost, add an `ADMIN_RESET` variable (Production) with a value you have not used before, such as today's date, and redeploy. The new temporary password is in the Build Logs. Each value works only once.

To fill the live site with a made-up school, classes and scores, set `DEMO_DATA` to `them` (Production) and redeploy. The shared password of the made-up accounts is in the Build Logs. Set it to `xoa` and redeploy to delete that school and everything in it. Real schools are never touched.

---
*Designed & Developed for Educational Research Purposes.*
