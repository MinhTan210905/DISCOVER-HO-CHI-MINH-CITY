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
- 🤖 **Trợ lý ảo AI (Gemini Agent)**: Chatbot tích hợp API của Google Gemini, được tinh chỉnh (prompt engineering) với Cơ sở tri thức (Knowledge Base) chuyên sâu về TP.HCM, hoạt động như một chuyên gia bản địa giải đáp thắc mắc 24/7.
- 👨‍🏫 **Hệ thống Quản lý Học tập (LMS)**: Quản lý, thống kê và theo dõi tiến độ học tập (Learning Analytics) với hệ thống phân quyền 4 cấp độ (Quản trị viên, Nhà trường, Giáo viên, Học sinh).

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
git clone https://github.com/your-username/KhamPhaTPHCM.git
cd KhamPhaTPHCM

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
Khi đưa lên mạng, nên cho web dùng một tài khoản MySQL ít quyền: xem `database/create-app-user.sql`.

**Bước 4: Khởi chạy hệ thống**
Khởi động đồng thời cả 2 terminal:
```bash
# Terminal 1: Khởi động Backend (Port 5000)
cd server
npm run dev

# Terminal 2: Khởi động Frontend (Port 5173)
cd KhamPhaTPHCM
npm run dev
```
Truy cập ứng dụng tại: `http://localhost:5173`

**Đưa lên mạng (web và server cùng nằm trên Vercel, MySQL ở Aiven)**

Vercel chạy server trong thư mục `server/` qua file `api/index.js`. Trong trang quản trị Vercel, vào **Settings > Environment Variables**, thêm các biến sau và chỉ chọn môi trường **Production**:

| Biến | Lấy ở đâu |
| --- | --- |
| `DATABASE_URL` | Nút Copy cạnh **Service URI** của dịch vụ MySQL trên Aiven |
| `DB_SSL_CA` | Nội dung **CA certificate** (file `ca.pem`), cũng ở trang đó |
| `GEMINI_API_KEY` | Google AI Studio (tùy chọn, để dùng trợ lí ảo) |

Không cần đặt `NODE_ENV`, `CORS_ORIGIN` hay biến nào bắt đầu bằng `VITE_`. Khóa kí phiên đăng nhập tự sinh từ mật khẩu database, muốn dùng khóa riêng thì thêm `JWT_SECRET`. Dữ liệu nằm ở database khác tên trong Service URI thì thêm `DB_NAME`.

Mỗi lần nhánh `main` có code mới, Vercel tự nâng cấp database rồi mới đưa web lên. Nếu thiếu biến hoặc database không trả lời, lần đưa lên bị hủy và web cũ vẫn chạy. Lý do nằm trong Build Logs.

Cũng trong bước đó, tài khoản nào còn dùng mật khẩu mẫu của bản cũ sẽ bị đổi mật khẩu. Mật khẩu tạm của tài khoản quản trị in trong Build Logs một lần, chỉ người vào được dự án Vercel mới xem được, và web bắt đổi ở lần đăng nhập đầu.

Muốn web nhanh hơn thì vào **Settings > Functions** và chọn vùng gần nơi đặt database.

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
- 🤖 **AI Assistant (Gemini Agent)**: A Chatbot integrated with Google's Gemini API, customized via prompt engineering with a specialized Knowledge Base about HCMC. It acts as a local expert answering questions 24/7.
- 👨‍🏫 **Learning Management System (LMS)**: Tracks and manages learning progress (Learning Analytics) with a robust 4-tier Role-Based Access Control system (Admin, School, Teacher, Student).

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
git clone https://github.com/your-username/KhamPhaTPHCM.git
cd KhamPhaTPHCM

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
In production, run the web server with a low-privilege MySQL user: see `database/create-app-user.sql`.

**Step 4: Run the application**
Start both servers in separate terminals:
```bash
# Terminal 1: Start Backend (Port 5000)
cd server
npm run dev

# Terminal 2: Start Frontend (Port 5173)
cd KhamPhaTPHCM
npm run dev
```
Access the application at: `http://localhost:5173`

**Deploying (web and server both on Vercel, MySQL on Aiven)**

Vercel runs the code in `server/` through `api/index.js`. In **Settings > Environment Variables**, add these for the **Production** environment only: `DATABASE_URL` (the Service URI from Aiven), `DB_SSL_CA` (the full text of Aiven's `ca.pem`), and optionally `GEMINI_API_KEY`. Do not set `NODE_ENV`. The session signing key is derived from the database password unless you add your own `JWT_SECRET`. Add `DB_NAME` if your data lives in a different database than the one in the Service URI.

Each deployment of `main` upgrades the database first. If a variable is missing or the database does not answer, the deployment is cancelled and the previous version stays online. The reason is in the Build Logs. The same step changes the password of any account that still uses the old sample password, and prints a one-time password for the admin account in the Build Logs.

---
*Designed & Developed for Educational Research Purposes.*
