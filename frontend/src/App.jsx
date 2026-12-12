import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { PageTransition } from './components/MotionPrimitives';

// Layout components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Public pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CoursesCatalog from './pages/CoursesCatalog';
import CourseDetail from './pages/CourseDetail';

// Student pages
import MyCourses from './pages/student/MyCourses';
import CourseLearningView from './pages/student/CourseLearningView';
import MyGrades from './pages/student/MyGrades';
import Profile from './pages/Profile';

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import CourseEditor from './pages/teacher/CourseEditor';
import ManageAssignments from './pages/teacher/ManageAssignments';

// Admin pages
import ManageUsers from './pages/admin/ManageUsers';
import ManageCategories from './pages/admin/ManageCategories';
import ManageCourses from './pages/admin/ManageCourses';

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/courses" element={<CoursesCatalog />} />
          <Route path="/courses/:id" element={<CourseDetail />} />

          {/* Authenticated Shared Routes (Profile & Learning Room for Student/Owner Teacher/Admin) */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin']} />}>
            <Route path="/profile" element={<Profile />} />
            <Route path="/courses/:id/learn" element={<CourseLearningView />} />
          </Route>

          {/* Student Routes */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student/my-courses" element={<MyCourses />} />
            <Route path="/student/grades" element={<MyGrades />} />
          </Route>

          {/* Teacher Routes */}
          <Route element={<ProtectedRoute allowedRoles={['teacher', 'admin']} />}>
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/courses/create" element={<CourseEditor />} />
            <Route path="/teacher/courses/:id/edit" element={<CourseEditor />} />
            <Route path="/teacher/assignments" element={<ManageAssignments />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/categories" element={<ManageCategories />} />
            <Route path="/admin/courses" element={<ManageCourses />} />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
            <Navbar />

            <main className="flex-1">
              <AnimatedRoutes />
            </main>

            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
