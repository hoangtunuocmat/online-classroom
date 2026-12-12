import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Comment from '../models/Comment.js';

dotenv.config({ path: path.resolve('.env') });

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online_classroom';
    console.log(`[Seeder] Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    // Clear old data
    console.log('[Seeder] Cleaning existing collections...');
    await User.deleteMany();
    await Category.deleteMany();
    await Course.deleteMany();
    await Enrollment.deleteMany();
    await Assignment.deleteMany();
    await Submission.deleteMany();
    await Comment.deleteMany();

    // 1. Create Users
    console.log('[Seeder] Seeding Users...');
    const admin = await User.create({
      fullName: 'Quản Trị Viên (Admin)',
      email: 'admin@classroom.com',
      password: 'admin123',
      role: 'admin',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Admin',
      bio: 'Hệ thống Quản trị viên Trường Đại học',
    });

    const teacher1 = await User.create({
      fullName: 'TS. Nguyễn Văn Toàn',
      email: 'teacher@classroom.com',
      password: 'teacher123',
      role: 'teacher',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Toan',
      bio: 'Giảng viên Bộ môn Công nghệ Phần mềm & Web Fullstack',
    });

    const teacher2 = await User.create({
      fullName: 'ThS. Trần Thị Mai',
      email: 'teacher2@classroom.com',
      password: 'teacher123',
      role: 'teacher',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mai',
      bio: 'Chuyên gia Khoa học Dữ liệu và Trí tuệ Nhân tạo',
    });

    const student1 = await User.create({
      fullName: 'Lê Hoàng Nam',
      email: 'student@classroom.com',
      password: 'student123',
      role: 'student',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nam',
      bio: 'Sinh viên năm 3 ngành Công nghệ Thông tin',
    });

    const student2 = await User.create({
      fullName: 'Phạm Thu Hà',
      email: 'student2@classroom.com',
      password: 'student123',
      role: 'student',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ha',
      bio: 'Đam mê phát triển ứng dụng di động và UI/UX',
    });

    const student3 = await User.create({
      fullName: 'Vũ Minh Khang',
      email: 'student3@classroom.com',
      password: 'student123',
      role: 'student',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Khang',
    });

    // 2. Create Categories
    console.log('[Seeder] Seeding Categories...');
    const catWeb = await Category.create({
      name: 'Lập trình Web MERN Stack',
      description: 'MongoDB, Express.js, React.js, Node.js từ cơ bản đến nâng cao',
      icon: 'code',
    });

    const catAI = await Category.create({
      name: 'Trí tuệ Nhân tạo & AI',
      description: 'Machine Learning, Deep Learning, Computer Vision và NLP',
      icon: 'cpu',
    });

    const catMobile = await Category.create({
      name: 'Lập trình Di động (Mobile)',
      description: 'React Native, Flutter và Android SDK chuyên sâu',
      icon: 'smartphone',
    });

    const catDB = await Category.create({
      name: 'Cơ sở Dữ liệu & Cloud',
      description: 'MongoDB, SQL, Redis, Docker và kiến trúc Microservices',
      icon: 'database',
    });

    // 3. Create Courses
    console.log('[Seeder] Seeding Courses & Lessons...');
    const course1 = await Course.create({
      title: 'Lập trình Web Hiện đại với MERN Stack 2026',
      description: 'Khóa học hướng dẫn toàn diện từ xây dựng REST API với Node.js, Express, MongoDB đến xây dựng giao diện hiện đại với React, Tailwind CSS và phân quyền JWT bảo mật cao.',
      thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
      category: catWeb._id,
      teacher: teacher1._id,
      status: 'published',
      lessons: [
        {
          title: 'Bài 1: Giới thiệu tổng quan kiến trúc MERN Stack',
          type: 'video',
          content: 'https://www.youtube.com/watch?v=7CqJlxBYj-M',
          order: 1,
        },
        {
          title: 'Bài 2: Thiết kế cơ sở dữ liệu MongoDB và Mongoose Schema',
          type: 'reading',
          content: 'Trong bài này, chúng ta sẽ tìm hiểu cách thiết kế Schema chuẩn, cách tạo Virtual fields, Index tăng tốc truy vấn, và xử lý quan hệ giữa các Collections (Referencing vs Embedding).',
          order: 2,
        },
        {
          title: 'Bài 3: Tài liệu Slide Bài giảng: Xác thực JWT & Phân quyền bảo mật',
          type: 'pdf',
          fileUrl: '', // Sample PDF indicator
          fileName: 'MERN_Authentication_Security_Lecture.pdf',
          order: 3,
        },
        {
          title: 'Bài 4: Xây dựng RESTful API với Express.js và Controllers',
          type: 'video',
          content: 'https://www.youtube.com/watch?v=-0exw-9YJBo',
          order: 4,
        },
      ],
    });

    const course2 = await Course.create({
      title: 'Nhập môn Trí tuệ Nhân tạo & Machine Learning thực chiến',
      description: 'Nắm vững các thuật toán Học có giám sát (Supervised Learning), Học không giám sát, xử lý dữ liệu với Pandas, Scikit-learn và xây dựng mô hình dự đoán đầu tiên.',
      thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&q=80',
      category: catAI._id,
      teacher: teacher2._id,
      status: 'published',
      lessons: [
        {
          title: 'Bài 1: Tổng quan về Trí tuệ Nhân tạo hiện đại',
          type: 'video',
          content: 'https://www.youtube.com/watch?v=JMUxmLyrhSk',
          order: 1,
        },
        {
          title: 'Bài 2: Giáo trình Thực hành Python & Thư viện Numpy/Pandas',
          type: 'pdf',
          fileUrl: '',
          fileName: 'Python_DataScience_Handbook.pdf',
          order: 2,
        },
      ],
    });

    const course3 = await Course.create({
      title: 'Thiết kế Hệ thống Cơ sở Dữ liệu Phân tán & Tối ưu Query',
      description: 'Chuyên đề nâng cao về Indexing, Sharding, Replica Sets trong MongoDB, kết hợp bộ nhớ đệm Redis để tối ưu hóa hiệu năng ứng dụng quy mô lớn.',
      thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80',
      category: catDB._id,
      teacher: teacher1._id,
      status: 'published',
      lessons: [
        {
          title: 'Bài 1: Nguyên lý hoạt động của Index trong MongoDB',
          type: 'reading',
          content: 'Tìm hiểu B-Tree index, Compound Index, Multikey Index và cách dùng `explain("executionStats")` để phân tích query plan.',
          order: 1,
        },
      ],
    });

    // 4. Create Enrollments
    console.log('[Seeder] Seeding Enrollments...');
    await Enrollment.create({
      course: course1._id,
      student: student1._id,
      completedLessons: [course1.lessons[0]._id, course1.lessons[1]._id],
    });

    await Enrollment.create({
      course: course2._id,
      student: student1._id,
      completedLessons: [course2.lessons[0]._id],
    });

    // 100% completed course for student1 to showcase Completion Certificate
    await Enrollment.create({
      course: course3._id,
      student: student1._id,
      completedLessons: [course3.lessons[0]._id],
    });

    await Enrollment.create({
      course: course1._id,
      student: student2._id,
      completedLessons: [course1.lessons[0]._id],
    });

    // 5. Create Assignments
    console.log('[Seeder] Seeding Assignments...');
    const assign1 = await Assignment.create({
      course: course1._id,
      title: 'Bài tập 1: Xây dựng RESTful API Quản lý Người dùng & Đăng nhập JWT',
      instructions: 'Sinh viên tạo các API: POST /api/auth/register, POST /api/auth/login, GET /api/auth/me với mã hóa bcrypt và phân quyền JWT. Nộp link GitHub hoặc file ZIP bài làm kèm file kiểm thử Postman.',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      maxScore: 100,
    });

    const assign2 = await Assignment.create({
      course: course1._id,
      title: 'Bài tập 2: Thiết kế Mongoose Schema và Viết API CRUD Khóa học',
      instructions: 'Định nghĩa Course Model có liên kết Category và Teacher. Viết controller xử lý thêm/sửa/xóa khóa học với phân quyền Giảng viên.',
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      maxScore: 100,
    });

    // 6. Create Submissions
    console.log('[Seeder] Seeding Submissions...');
    await Submission.create({
      assignment: assign1._id,
      course: course1._id,
      student: student1._id,
      textSubmission: 'Em xin nộp bài tập 1. Mã nguồn repository: https://github.com/student/mern-auth-demo. Em đã hoàn thiện đầy đủ đăng ký, đăng nhập và middleware bảo vệ token.',
      score: 95,
      feedback: 'Bài làm rất tốt, code sạch sẽ, xử lý ngoại lệ đầy đủ. Điểm cộng cho phần validation email và password.',
      status: 'graded',
    });

    await Submission.create({
      assignment: assign1._id,
      course: course1._id,
      student: student2._id,
      textSubmission: 'Em đã hoàn thiện bài tập và test thành công bằng Postman. Thầy xem giúp em ạ.',
      status: 'submitted',
    });

    // 7. Create Sample Lesson Comments (Q&A)
    console.log('[Seeder] Seeding Lesson Discussions...');
    await Comment.create({
      course: course1._id,
      lessonId: course1.lessons[0]._id,
      author: student1._id,
      content: 'Thầy ơi cho em hỏi sự khác biệt chính giữa Mongoose ODM và MongoDB Driver thuần trong Node.js là gì ạ?',
    });

    await Comment.create({
      course: course1._id,
      lessonId: course1.lessons[0]._id,
      author: teacher1._id,
      content: 'Chào Nam, Mongoose cung cấp sẵn Schema validation, Middleware hooks (như pre-save băm mật khẩu), Virtuals và Populate giúp code sạch và an toàn hơn nhiều so với Driver thuần em nhé!',
    });

    console.log('==================================================');
    console.log('✅ SEED DATABASE THÀNH CÔNG VỚI DỮ LIỆU ĐẦY ĐỦ!');
    console.log('==================================================');
    console.log('Tài khoản mẫu:');
    console.log('1. Admin:    admin@classroom.com    / admin123');
    console.log('2. Teacher:  teacher@classroom.com  / teacher123');
    console.log('3. Student:  student@classroom.com  / student123');
    console.log('==================================================');

    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi seed database:', error);
    process.exit(1);
  }
};

seedData();
