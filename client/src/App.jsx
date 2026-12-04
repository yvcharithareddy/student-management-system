import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Courses from './pages/Courses';
import MyStudents from './pages/MyStudents';
import Attendance from './pages/Attendance';
import Marks from './pages/Marks';
import Assignments from './pages/Assignments';
import MyAttendance from './pages/MyAttendance';
import MyMarks from './pages/MyMarks';
import Profile from './pages/Profile';

// Protected route with role-based access
function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="courses" element={<Courses />} />
        <Route path="assignments" element={<Assignments />} />

        {/* Admin */}
        <Route path="teachers" element={<Protected roles={['admin']}><Users key="teacher" role="teacher" /></Protected>} />
        <Route path="students" element={<Protected roles={['admin']}><Users key="student" role="student" /></Protected>} />

        {/* Teacher */}
        <Route path="my-students" element={<Protected roles={['teacher']}><MyStudents /></Protected>} />
        <Route path="attendance" element={<Protected roles={['teacher']}><Attendance /></Protected>} />
        <Route path="marks" element={<Protected roles={['teacher']}><Marks /></Protected>} />

        {/* Student */}
        <Route path="my-attendance" element={<Protected roles={['student']}><MyAttendance /></Protected>} />
        <Route path="my-marks" element={<Protected roles={['student']}><MyMarks /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
