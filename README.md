# 🎓 Hệ Thống Lớp Học Trực Tuyến (Online Classroom)
> **Đồ án Tiểu luận Cuối kỳ - Môn Lập trình Web**  
> **Công nghệ áp dụng:** MERN Stack (MongoDB, Express.js, React.js, Node.js) & Tailwind CSS

---

## 🌟 1. Giới thiệu Đề tài
Dự án **Online Classroom Pro** là một hệ thống quản lý học tập trực tuyến (LMS) toàn diện, cho phép kết nối giữa **Nhà trường (Admin)**, **Giảng viên (Teacher)** và **Sinh viên (Student)**. Ứng dụng đáp ứng chuẩn kiến trúc RESTful API, bảo mật phân quyền đa vai trò với JWT, lưu trữ cơ sở dữ liệu trên MongoDB với Mongoose ODM, cùng giao diện hiện đại, responsive và trực quan xây dựng bằng React.js và Tailwind CSS.

---

## 🚀 2. Các Tính năng Cốt lõi (Core Features)

### 🔐 Xác thực & Phân quyền (Authentication & Authorization)
- Đăng ký và đăng nhập bảo mật bằng mã hóa mật khẩu một chiều **`bcryptjs`**.
- Cấp phát và xác thực định danh qua **JWT (JSON Web Token)** với thời gian hết hạn an toàn.
- Phân chia 3 vai trò rõ rệt: **Admin** (Quản trị viên), **Teacher** (Giảng viên), **Student** (Sinh viên).
- Bảo vệ các đường dẫn nhạy cảm ở cả Frontend (React Protected Routes) và Backend (Express Auth Middleware).

### 👨‍🏫 Dành cho Giảng viên (Teacher)
- **CRUD Khóa học**: Tạo mới, xem danh sách, chỉnh sửa nội dung và xóa các khóa học do mình phụ trách.
- **Quản lý Tài liệu & Bài giảng Đa phương tiện**:
  - Tải lên tài liệu **PDF** (lưu trữ và phục vụ tải xuống qua Multer).
  - Tích hợp liên kết **Video bài giảng** (hỗ trợ phát trực tiếp video YouTube/Vimeo).
  - Soạn thảo **Bài đọc văn bản** (lý thuyết, mã nguồn code mẫu).
- **Quản lý Bài tập (Assignments)**:
  - Giao bài tập mới, chỉnh sửa hoặc xóa bài tập kèm yêu cầu chi tiết, tệp hướng dẫn đính kèm, thang điểm và hạn nộp (Deadline).
- **Quản lý Sinh viên & Chấm điểm (Grading)**:
  - Xem danh sách sinh viên đã ghi danh vào lớp kèm tiến độ hoàn thành bài học (%).
  - Xem bài nộp của sinh viên (file đính kèm hoặc nội dung văn bản).
  - Chấm điểm số và nhập lời nhận xét, góp ý trực tiếp cho sinh viên.

- **Hồ sơ Cá nhân & Trải nghiệm Chuyên nghiệp**:
  - Trang quản lý hồ sơ cá nhân (`/profile`) cho phép cập nhật họ tên, tiểu sử (bio), chọn/thay đổi ảnh đại diện và đổi mật khẩu bảo mật.
  - Hệ thống thông báo **Toast Animation** và **Modal Xác nhận** hiện đại thay thế hoàn toàn hộp thoại trình duyệt mặc định.

### 👨‍🎓 Dành cho Sinh viên (Student)
- **Khám phá & Ghi danh**:
  - Xem danh mục khóa học đang mở, tìm kiếm theo từ khóa và lọc theo chuyên ngành.
  - Thực hiện ghi danh (Enroll) vào khóa học chỉ với 1 click.
- **Phòng học Trực tuyến**:
  - Xem danh sách bài giảng theo thứ tự đề cương.
  - Xem video hướng dẫn, đọc lý thuyết hoặc tải về tài liệu bài giảng định dạng PDF.
  - Đánh dấu hoàn thành từng bài học để tự động cập nhật thanh tiến độ (Progress Bar %) và vòng tròn tiến độ.
  - Tham gia **Thảo luận & Hỏi đáp (Q&A)** trực tiếp bên dưới từng bài giảng cùng Giảng viên và các bạn học.
- **Làm & Nộp bài tập**:
  - Xem danh sách bài tập của khóa học kèm hạn nộp (nhãn đếm ngược Deadline) và thang điểm.
  - Nộp bài tập dưới dạng văn bản (text/link GitHub) hoặc đính kèm tệp tin (PDF, ZIP, Word).
  - Tra cứu điểm số và nhận xét từ giảng viên hoặc xem tổng hợp tại trang **Bảng điểm & Lịch nộp bài** (`/student/grades`).
  - Nhận **Chứng nhận Hoàn thành Khóa học** (kèm con dấu và chức năng in/lưu PDF) khi đạt tiến độ 100%.

### 🛡️ Dành cho Quản trị viên (Admin)
- **Quản lý Người dùng**:
  - Xem toàn bộ danh sách tài khoản trong hệ thống kèm vai trò và ngày tham gia.
  - Khóa (Lock) hoặc Mở khóa (Unlock) tài khoản người dùng ngay lập tức khi phát hiện vi phạm.
  - Xóa tài khoản người dùng.
- **Quản lý Danh mục & Khóa học Toàn hệ thống**:
  - Thêm, sửa, xóa các danh mục chuyên ngành đào tạo trên toàn hệ thống.
  - Giám sát tất cả khóa học trên toàn nền tảng (ẩn/hiển thị trạng thái hoặc xóa khóa học).

---

## 🛠️ 3. Công nghệ Sử dụng (Tech Stack)

| Thành phần | Công nghệ | Chi tiết sử dụng |
| :--- | :--- | :--- |
| **Frontend** | React 18 (Vite) | Functional Components, Hooks (`useState`, `useEffect`, `useContext`) |
| **Styling** | Tailwind CSS, Framer Motion & Lucide Icons | Responsive UI, animation sáng tạo (3D Tilt, Spotlight, Progress Ring, Celebration Burst) |
| **State** | React Context API | `AuthContext` quản lý trạng thái đăng nhập và phân quyền tập trung |
| **HTTP Client**| Axios | Cấu hình Interceptors tự động gắn JWT Bearer Token |
| **Backend** | Node.js & Express.js | Kiến trúc MVC, tách biệt Routes, Controllers, Middlewares, Models |
| **Database** | MongoDB & Mongoose | Lược đồ Schema có validation, quan hệ Referencing, Indexes, Timestamps |
| **Bảo mật** | JWT & Bcrypt.js | Băm mật khẩu salt 10, xác thực token xác minh vai trò |
| **Tải tệp** | Multer | Xử lý upload tài liệu PDF bài giảng và bài tập nộp |

---

## 📂 4. Cấu trúc Thư mục Dự án

```text
Online Classroom/
├── backend/
│   ├── src/
│   │   ├── config/            # Kết nối MongoDB (db.js)
│   │   ├── controllers/       # Xử lý logic nghiệp vụ từng chức năng
│   │   ├── middlewares/       # JWT Protect, Phân quyền Role, Multer, Error Handler
│   │   ├── models/            # Mongoose Schemas (User, Course, Category, Enrollment, Assignment, Submission)
│   │   ├── routes/            # Khai báo các RESTful API Endpoints
│   │   ├── utils/             # JWT generator, Database Seeder script
│   │   └── server.js          # Khởi tạo Express server
│   ├── uploads/               # Thư mục lưu tệp PDF và bài nộp sinh viên
│   ├── .env.example           # Mẫu cấu hình biến môi trường
│   ├── .gitignore             # Loại bỏ node_modules và .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios client instance + JWT interceptors
│   │   ├── components/        # Navbar, CourseCard, ProtectedRoute, LoadingSpinner...
│   │   ├── context/           # AuthContext quản lý phiên đăng nhập
│   │   ├── pages/             # Trang Home, Login, Register, Catalog, Learning, Dashboard...
│   │   ├── App.jsx            # Cấu hình Router (React Router DOM v6)
│   │   └── main.jsx
│   ├── tailwind.config.js     # Cấu hình Tailwind CSS
│   ├── vite.config.js         # Cấu hình Vite & API Proxy
│   ├── .gitignore             # Loại bỏ node_modules và dist
│   └── package.json
│
├── package.json               # Root scripts quản lý cả Frontend & Backend
├── .gitignore                 # Root gitignore bảo vệ an toàn mã nguồn
└── README.md                  # Hướng dẫn chi tiết dự án
```

---

## ⚡ 5. Hướng dẫn Cài đặt & Khởi chạy Cục bộ (Installation Guide)

### Bước 1: Yêu cầu môi trường
- Đã cài đặt **Node.js** (Khuyên dùng v18.x trở lên)
- Đã cài đặt **MongoDB** (chạy cục bộ tại `mongodb://127.0.0.1:27017` hoặc dùng chuỗi kết nối **MongoDB Atlas**)

### Bước 2: Cài đặt Dependencies cho cả Backend & Frontend
Mở Terminal tại thư mục gốc của dự án:
```bash
# Cài đặt thư viện Backend
cd backend
npm install

# Cài đặt thư viện Frontend
cd ../frontend
npm install
```

### Bước 3: Cấu hình Biến môi trường (.env)
Tại thư mục `backend/`, tạo file `.env` (hoặc sao chép từ `.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_classroom
JWT_SECRET=super_secret_jwt_key_online_classroom_2026_dev
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```
*(Nếu bạn dùng MongoDB Atlas trên đám mây, hãy thay `MONGO_URI` bằng chuỗi kết nối của Atlas).*

### Bước 4: Tự động Nạp Dữ liệu Mẫu (Seed Database)
Chỉ cần chạy lệnh sau tại thư mục `backend` để tự động tạo tài khoản mẫu, khóa học mẫu, đề cương bài giảng và bài tập:
```bash
cd backend
npm run seed
```

### Bước 5: Khởi chạy Dự án

**1. Khởi chạy Backend API Server:**
```bash
cd backend
npm start
# Server sẽ lắng nghe tại: http://localhost:5000
```

**2. Khởi chạy Frontend React App:**
Mở một cửa sổ Terminal mới:
```bash
cd frontend
npm run dev
# Ứng dụng giao diện mở tại: http://localhost:5173
```

Mở trình duyệt và truy cập: **`http://localhost:5173`** để bắt đầu trải nghiệm!

---

## 🔑 6. Danh sách Tài khoản Dùng thử (Demo Accounts)

Trên trang Đăng nhập (`/login`), hệ thống đã tích hợp sẵn **các nút Đăng nhập nhanh 1-Click** cho từng vai trò:

| Vai trò (Role) | Email đăng nhập | Mật khẩu mặc định | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@classroom.com` | `admin123` | Quản lý người dùng (Khóa/Mở), Quản lý Danh mục |
| **Giảng viên (Teacher)** | `teacher@classroom.com` | `teacher123` | Tạo khóa học, đăng bài giảng, giao bài tập & chấm điểm |
| **Giảng viên 2** | `teacher2@classroom.com` | `teacher123` | Quản lý các lớp AI & Machine Learning |
| **Sinh viên (Student)** | `student@classroom.com` | `student123` | Ghi danh khóa học, học bài, nộp bài tập & xem điểm |
| **Sinh viên 2** | `student2@classroom.com` | `student123` | Tài khoản sinh viên thực hành |

---

## 📡 7. Danh sách RESTful API Endpoints Chính

### Xác thực & Người dùng (`/api/auth` & `/api/users`)
- `POST /api/auth/register` - Đăng ký tài khoản mới (Sinh viên/Giảng viên).
- `POST /api/auth/login` - Đăng nhập nhận JWT Token.
- `GET /api/auth/me` - Lấy thông tin tài khoản hiện tại *(Yêu cầu Token)*.
- `PUT /api/auth/profile` - Cập nhật hồ sơ cá nhân *(Yêu cầu Token)*.
- `PUT /api/auth/password` - Đổi mật khẩu bảo mật *(Yêu cầu Token)*.
- `GET /api/users/stats` - Thống kê tổng quan toàn hệ thống cho biểu đồ *(Admin)*.
- `GET /api/users` - Danh sách người dùng hệ thống *(Admin)*.
- `PATCH /api/users/:id/toggle-status` - Khóa/Mở khóa tài khoản *(Admin)*.
- `DELETE /api/users/:id` - Xóa người dùng *(Admin)*.

### Danh mục Khóa học (`/api/categories`)
- `GET /api/categories` - Lấy danh sách tất cả danh mục *(Công khai)*.
- `POST /api/categories` - Tạo danh mục mới *(Admin)*.
- `PUT /api/categories/:id` - Cập nhật danh mục *(Admin)*.
- `DELETE /api/categories/:id` - Xóa danh mục *(Admin)*.

### Khóa học & Bài giảng (`/api/courses`)
- `GET /api/courses` - Xem danh sách khóa học mở *(Hỗ trợ tìm kiếm & lọc)*.
- `GET /api/courses/admin/all` - Xem tất cả khóa học toàn hệ thống *(Admin)*.
- `GET /api/courses/:id` - Xem chi tiết khóa học và đề cương bài giảng.
- `GET /api/courses/teacher/my-courses` - Danh sách khóa học do Giảng viên tạo *(Teacher)*.
- `POST /api/courses` - Tạo mới khóa học *(Teacher)*.
- `PUT /api/courses/:id` - Cập nhật thông tin khóa học *(Teacher/Admin)*.
- `DELETE /api/courses/:id` - Xóa khóa học và dữ liệu liên quan *(Teacher/Admin)*.
- `POST /api/courses/:id/lessons` - Đăng tải bài giảng (Video, PDF, Bài đọc) *(Teacher)*.
- `PUT /api/courses/:courseId/lessons/:lessonId` - Chỉnh sửa bài giảng *(Teacher)*.
- `DELETE /api/courses/:courseId/lessons/:lessonId` - Xóa bài giảng *(Teacher)*.

### Ghi danh & Tiến độ (`/api/enrollments`)
- `POST /api/enrollments` - Sinh viên ghi danh vào khóa học *(Student)*.
- `GET /api/enrollments/my-courses` - Danh sách các khóa học đã ghi danh kèm tiến độ *(Student)*.
- `POST /api/enrollments/:courseId/toggle-lesson` - Cập nhật trạng thái đã học bài giảng *(Student)*.
- `GET /api/enrollments/course/:courseId/students` - Danh sách sinh viên đã ghi danh *(Teacher)*.

### Bài tập & Chấm điểm (`/api/assignments` & `/api/submissions`)
- `GET /api/assignments/course/:courseId` - Danh sách bài tập của khóa học.
- `POST /api/assignments` - Tạo bài tập mới kèm file đính kèm *(Teacher)*.
- `PUT /api/assignments/:id` - Chỉnh sửa bài tập *(Teacher)*.
- `DELETE /api/assignments/:id` - Xóa bài tập *(Teacher)*.
- `POST /api/submissions` - Sinh viên nộp bài tập (upload file hoặc text) *(Student)*.
- `GET /api/submissions/my-grades` - Tổng hợp bảng điểm & hạn nộp của sinh viên *(Student)*.
- `GET /api/submissions/assignment/:assignmentId` - Xem danh sách bài nộp của sinh viên *(Teacher)*.
- `PUT /api/submissions/:id/grade` - Chấm điểm và nhập nhận xét *(Teacher)*.

### Thảo luận Bài giảng (`/api/comments`)
- `GET /api/comments/course/:courseId/lesson/:lessonId` - Xem danh sách bình luận/hỏi đáp trong bài học.
- `POST /api/comments` - Đăng bình luận hoặc câu hỏi mới.
- `DELETE /api/comments/:id` - Xóa bình luận *(Tác giả / Giảng viên / Admin)*.

---

## 🛡️ 8. Hướng dẫn Đẩy Code lên GitHub (Git Submission)

Hệ thống đã được thiết lập sẵn file **`.gitignore`** ở cả thư mục gốc, thư mục backend và frontend nhằm đảm bảo **tuyệt đối không bị lộ file `.env` hoặc tải lên thư mục `node_modules` nặng**.

Các bước đẩy mã nguồn lên GitHub:
```bash
# 1. Khởi tạo Git repository (nếu chưa có)
git init

# 2. Thêm tất cả các file mã nguồn vào Staging
git add .

# 3. Tạo commit đầu tiên
git commit -m "feat: complete Online Classroom MERN Stack final project"

# 4. Liên kết với remote repository trên GitHub của bạn
git branch -M main
git remote add origin https://github.com/<tai-khoan-cua-ban>/online-classroom-mern.git

# 5. Đẩy code lên GitHub
git push -u origin main
```
