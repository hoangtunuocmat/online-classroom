# BÁO CÁO TIỂU LUẬN CUỐI KỲ
## MÔN HỌC: LẬP TRÌNH WEB (MERN STACK)

---

### THÔNG TIN ĐỀ TÀI & SINH VIÊN
* **Tên đề tài:** Xây dựng Hệ thống Lớp học Trực tuyến (Online Classroom Pro)
* **Công nghệ thực hiện:** MERN Stack (MongoDB, Express.js, React.js, Node.js)
* **Sinh viên / Nhóm thực hiện:** [Điền Họ và tên sinh viên tại đây]
* **Mã số sinh viên (MSSV):** [Điền MSSV tại đây]
* **Lớp:** [Điền Lớp học phần tại đây]
* **Giảng viên hướng dẫn:** [Điền tên Giảng viên hướng dẫn]
* **Năm học:** 2026 - 2027

---

## 1. GIỚI THIỆU TỔNG QUAN VỀ ỨNG DỤNG

### 1.1. Bối cảnh và Mục tiêu đề tài
Trong kỷ nguyên giáo dục số (EdTech), việc học tập và trao đổi tài liệu giảng dạy trực tuyến đã trở thành một nhu cầu thiết yếu đối với các cơ sở đào tạo đại học và cao đẳng. Mục tiêu của dự án là xây dựng một **Hệ thống Lớp học Trực tuyến (Online Classroom)** chuẩn hóa theo kiến trúc fullstack MERN, cung cấp một nền tảng trực quan và thuận tiện cho việc giảng dạy, học tập và quản lý học thuật.

### 1.2. Các tính năng đã hoàn thiện
Hệ thống được thiết kế với phân quyền bảo mật chặt chẽ cho 3 vai trò người dùng:

1. **Xác thực và Bảo mật (Authentication & Authorization):**
   - Đăng ký tài khoản dành cho Sinh viên và Giảng viên.
   - Đăng nhập bảo mật sử dụng JWT (JSON Web Token), mã hóa mật khẩu một chiều với thuật toán `bcryptjs`.
   - Kiểm tra và xác thực vai trò thông qua Middleware chuyên trách ở Backend và Route Guard ở Frontend.
   - Chặn quyền truy cập đối với các tài khoản bị Quản trị viên khóa.

2. **Chức năng dành cho Giảng viên (Teacher):**
   - **Quản lý Khóa học (CRUD):** Tạo mới khóa học, chỉnh sửa thông tin, cập nhật ảnh bìa và xóa khóa học.
   - **Đăng tải Đề cương & Tài liệu:** Tải lên tài liệu PDF (lưu trữ và tải về qua Multer), nhúng đường dẫn Video bài giảng (hỗ trợ player YouTube), soạn thảo nội dung đọc lý thuyết (Reading text).
   - **Giao bài tập (Assignments):** Tạo bài tập kèm hướng dẫn, tệp đính kèm, thang điểm và hạn nộp (Deadline).
   - **Chấm điểm & Đánh giá (Grading):** Xem danh sách bài nộp của sinh viên (file đính kèm hoặc văn bản), chấm điểm số trực quan và viết nhận xét góp ý.

3. **Chức năng dành cho Sinh viên (Student):**
   - **Duyệt & Ghi danh (Enroll):** Xem danh mục các lớp học mở, tìm kiếm và đăng ký tham gia khóa học.
   - **Học tập tương tác:** Xem nội dung bài giảng, xem video, tải tài liệu PDF bài học về máy, đánh dấu hoàn thành bài học để tính % tiến độ học tập (Progress Bar).
   - **Nộp bài tập:** Nộp bài tập dạng văn bản hoặc đính kèm tệp tin (PDF, ZIP, Word).
   - **Tra cứu kết quả:** Xem điểm số và nhận xét chi tiết của giảng viên ngay khi được chấm.

4. **Chức năng dành cho Quản trị viên (Admin):**
   - **Quản lý Người dùng:** Xem toàn bộ danh sách tài khoản, lọc theo vai trò, thực hiện Khóa / Mở khóa tài khoản ngay lập tức hoặc xóa người dùng.
   - **Quản lý Danh mục:** Thiết lập, chỉnh sửa và quản lý các danh mục chuyên ngành đào tạo trên toàn hệ thống.

---

## 2. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE DESIGN)

Ứng dụng sử dụng cơ sở dữ liệu NoSQL **MongoDB** với công cụ mô hình hóa dữ liệu **Mongoose ODM**. Thiết kế bao gồm 6 Collections chính với mối quan hệ liên kết (Referencing) chặt chẽ:

### 2.1. Lược đồ Quan hệ Dữ liệu (ERD Diagram)

```mermaid
erDiagram
    USERS ||--o{ COURSES : "teacher creates"
    USERS ||--o{ ENROLLMENTS : "student enrolls"
    USERS ||--o{ SUBMISSIONS : "student submits"
    CATEGORIES ||--o{ COURSES : "categorizes"
    COURSES ||--o{ ENROLLMENTS : "has enrolled"
    COURSES ||--o{ ASSIGNMENTS : "contains"
    ASSIGNMENTS ||--o{ SUBMISSIONS : "receives"

    USERS {
        ObjectId _id PK
        string fullName
        string email UK
        string password
        enum role "student, teacher, admin"
        string avatar
        boolean isActive
        date createdAt
    }

    CATEGORIES {
        ObjectId _id PK
        string name UK
        string description
        string icon
    }

    COURSES {
        ObjectId _id PK
        string title
        string description
        string thumbnail
        ObjectId category FK
        ObjectId teacher FK
        enum status "published, draft"
        array lessons "embedded subdocuments"
        date createdAt
    }

    ENROLLMENTS {
        ObjectId _id PK
        ObjectId course FK
        ObjectId student FK
        array completedLessons
        date enrolledAt
    }

    ASSIGNMENTS {
        ObjectId _id PK
        ObjectId course FK
        string title
        string instructions
        date dueDate
        number maxScore
        string fileAttachment
    }

    SUBMISSIONS {
        ObjectId _id PK
        ObjectId assignment FK
        ObjectId course FK
        ObjectId student FK
        string textSubmission
        string fileUrl
        number score
        string feedback
        enum status "submitted, graded"
        date submittedAt
    }
```

### 2.2. Chi tiết các Mongoose Schemas

* **Collection `User`:** Lưu trữ thông tin định danh và phân quyền. Sử dụng `pre('save')` hook để băm mật khẩu bằng `bcryptjs` và phương thức tùy biến `comparePassword()`.
* **Collection `Category`:** Quản lý danh mục khóa học, có ràng buộc `unique` cho tên danh mục để tránh trùng lặp.
* **Collection `Course`:** Chứa thông tin tổng thể của lớp học, giáo viên phụ trách (`ref: 'User'`), danh mục (`ref: 'Category'`), và mảng nhúng `lessons` (gồm `title`, `type`: `video` | `pdf` | `reading`, `content`, `fileUrl`, `order`).
* **Collection `Enrollment`:** Theo dõi sinh viên tham gia lớp học. Tạo `Compound Index { course: 1, student: 1, unique: true }` để đảm bảo mỗi sinh viên chỉ ghi danh một lần.
* **Collection `Assignment`:** Lưu trữ thông tin bài tập được giao bởi giảng viên kèm hạn nộp và file đính kèm.
* **Collection `Submission`:** Quản lý bài làm của sinh viên và kết quả chấm điểm của giảng viên. Compound Index `{ assignment: 1, student: 1, unique: true }` cho phép nộp và cập nhật bài nộp tương ứng.

---

## 3. TÀI LIỆU RESTFUL API ENDPOINTS

Hệ thống cung cấp đầy đủ các chuẩn HTTP Methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) với mã phản hồi HTTP tiêu chuẩn:

| Phương thức | Đường dẫn API Endpoint | Vai trò truy cập | Mô tả chức năng |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Public | Đăng ký tài khoản mới (Sinh viên/Giảng viên) |
| **POST** | `/api/auth/login` | Public | Đăng nhập hệ thống, trả về JWT Token |
| **GET** | `/api/auth/me` | Logged In | Lấy thông tin cá nhân của người dùng hiện tại |
| **GET** | `/api/users` | Admin | Lấy danh sách toàn bộ người dùng kèm lọc theo role |
| **PATCH** | `/api/users/:id/toggle-status` | Admin | Khóa hoặc mở khóa tài khoản người dùng |
| **DELETE** | `/api/users/:id` | Admin | Xóa tài khoản người dùng khỏi hệ thống |
| **GET** | `/api/categories` | Public | Xem danh sách tất cả danh mục khóa học |
| **POST** | `/api/categories` | Admin | Tạo danh mục khóa học mới |
| **PUT** | `/api/categories/:id` | Admin | Cập nhật thông tin danh mục |
| **DELETE** | `/api/categories/:id` | Admin | Xóa danh mục khóa học |
| **GET** | `/api/courses` | Public | Lấy danh sách khóa học đang mở (tìm kiếm & lọc) |
| **GET** | `/api/courses/admin/all` | Admin | Lấy toàn bộ khóa học trên hệ thống (công khai & bản nháp) |
| **GET** | `/api/courses/:id` | Public / Logged In | Xem chi tiết thông tin và đề cương khóa học |
| **GET** | `/api/courses/teacher/my-courses` | Teacher | Lấy danh sách khóa học do giảng viên hiện tại tạo |
| **POST** | `/api/courses` | Teacher | Tạo mới một khóa học |
| **PUT** | `/api/courses/:id` | Teacher/Admin | Chỉnh sửa thông tin hoặc trạng thái khóa học |
| **DELETE** | `/api/courses/:id` | Teacher/Admin | Xóa khóa học và toàn bộ bài tập liên quan |
| **POST** | `/api/courses/:id/lessons` | Teacher | Đăng tải bài giảng (Video, tài liệu PDF, bài đọc) |
| **PUT** | `/api/courses/:courseId/lessons/:lessonId`| Teacher | Chỉnh sửa thông tin hoặc tệp bài giảng |
| **DELETE** | `/api/courses/:courseId/lessons/:lessonId`| Teacher | Xóa bài giảng khỏi khóa học |
| **POST** | `/api/enrollments` | Student | Ghi danh (Enroll) vào một khóa học |
| **GET** | `/api/enrollments/my-courses` | Student | Xem danh sách khóa học đã đăng ký kèm tiến độ % |
| **GET** | `/api/enrollments/course/:courseId/students` | Teacher/Admin | Xem danh sách sinh viên đã ghi danh vào lớp |
| **POST** | `/api/enrollments/:courseId/toggle-lesson`| Student | Đánh dấu hoàn thành / chưa hoàn thành bài học |
| **GET** | `/api/assignments/course/:courseId` | Logged In | Lấy danh sách bài tập của khóa học |
| **POST** | `/api/assignments` | Teacher | Giao bài tập mới (hỗ trợ upload tệp hướng dẫn) |
| **PUT** | `/api/assignments/:id` | Teacher | Cập nhật thông tin bài tập |
| **DELETE** | `/api/assignments/:id` | Teacher | Xóa bài tập |
| **POST** | `/api/submissions` | Student | Nộp bài tập (hỗ trợ tải file đính kèm hoặc văn bản) |
| **GET** | `/api/submissions/assignment/:assignmentId`| Teacher | Xem tất cả bài nộp của sinh viên trong một bài tập |
| **PUT** | `/api/submissions/:id/grade` | Teacher | Nhập điểm số và phản hồi nhận xét bài làm |

---

## 4. HƯỚNG DẪN CÀI ĐẶT VÀ KHỞI CHẠY CỤC BỘ

### 4.1. Chuẩn bị môi trường
* Node.js v18.x trở lên.
* MongoDB (đang chạy tại máy cục bộ port 27017 hoặc tài khoản kết nối MongoDB Atlas).

### 4.2. Khởi chạy dự án
1. **Cài đặt dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
2. **Khởi tạo dữ liệu mẫu (Database Seeding):**
   ```bash
   cd backend
   npm run seed
   ```
3. **Chạy máy chủ Backend (Port 5000):**
   ```bash
   cd backend
   npm start
   ```
4. **Chạy ứng dụng Frontend (Port 5173):**
   ```bash
   cd frontend
   npm run dev
   ```
   Mở trình duyệt tại địa chỉ: `http://localhost:5173`.

---

## 5. HÌNH ẢNH MINH HỌA CÁC MÀN HÌNH CHỨC NĂNG

*(Sinh viên có thể chụp ảnh màn hình giao diện ứng dụng đang chạy và chèn vào các mục tương ứng dưới đây trước khi xuất ra file PDF nộp bài)*

1. **Màn hình Trang chủ (Landing Page):**
   - Banner giới thiệu hệ thống, các nút điều hướng nhanh và danh sách khóa học nổi bật.
   *(Chèn ảnh chụp màn hình Trang chủ tại đây)*

2. **Màn hình Đăng nhập & Đăng ký:**
   - Form xác thực với hỗ trợ 1-Click Login tài khoản Demo dành cho giảng viên chấm thi.
   *(Chèn ảnh chụp màn hình Đăng nhập tại đây)*

3. **Màn hình Danh mục Khóa học (Course Catalog):**
   - Thanh tìm kiếm theo từ khóa và các nút lọc nhanh theo chuyên ngành.
   *(Chèn ảnh chụp màn hình Danh mục tại đây)*

4. **Màn hình Phòng học Trực tuyến của Sinh viên (Learning Room):**
   - Danh sách bài học bên cạnh, màn hình xem video bài giảng hoặc tải tài liệu PDF, nút tích chọn bài học đã hoàn thành.
   *(Chèn ảnh chụp màn hình Phòng học tại đây)*

5. **Màn hình Nộp bài tập & Tra cứu điểm số:**
   - Giao diện sinh viên gửi bài làm (văn bản hoặc file) và bảng kết quả chấm điểm kèm nhận xét.
   *(Chèn ảnh chụp màn hình Nộp bài tập tại đây)*

6. **Màn hình Bảng điều khiển Giảng viên (Teacher Dashboard):**
   - Thống kê tổng số khóa học, sinh viên ghi danh, bảng quản lý khóa học và tạo bài giảng mới.
   *(Chèn ảnh chụp màn hình Dashboard Giảng viên tại đây)*

7. **Màn hình Chấm điểm của Giảng viên (Grading View):**
   - Danh sách bài nộp của sinh viên, xem file bài làm, hộp thoại nhập điểm và nhận xét góp ý.
   *(Chèn ảnh chụp màn hình Chấm điểm tại đây)*

8. **Màn hình Quản trị Người dùng của Admin:**
   - Danh sách toàn bộ tài khoản, các nút Khóa / Mở khóa và xóa người dùng.
   *(Chèn ảnh chụp màn hình Quản trị Admin tại đây)*

---

## 6. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
Dự án đã đáp ứng đầy đủ và vượt mức các yêu cầu đề ra trong đề thi tiểu luận cuối kỳ môn Lập trình Web. Mã nguồn được cấu trúc sạch sẽ, dễ bảo trì và có khả năng mở rộng cao. Hướng phát triển trong tương lai có thể tích hợp thêm phòng họp trực tuyến qua WebRTC (Video Conference) và hệ thống thi trắc nghiệm tính giờ tự động.
