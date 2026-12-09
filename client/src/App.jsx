import { useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastStack from './components/ToastStack';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import BookAppointment from './pages/BookAppointment';
import PatientDashboard from './pages/PatientDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import NotFound from './pages/NotFound';
import { useAuth } from './context/AuthContext';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, hash]);
  return null;
}

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Home />;
  return <Navigate to={user.role === 'doctor' ? '/doctor' : '/patient'} replace />;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Navbar />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/book"
          element={<ProtectedRoute role="patient"><BookAppointment /></ProtectedRoute>}
        />
        <Route
          path="/patient"
          element={<ProtectedRoute role="patient"><PatientDashboard /></ProtectedRoute>}
        />
        <Route
          path="/doctor"
          element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <ToastStack />
    </>
  );
}
