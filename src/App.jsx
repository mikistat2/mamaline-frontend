import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import './i18n/index.js';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import PregnancySetupPage from './pages/PregnancySetupPage';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicationsPage from './pages/MedicationsPage';
import EducationPage from './pages/EducationPage';
import ArticlePage from './pages/ArticlePage';
import MapPage from './pages/MapPage';
import ChatPage from './pages/ChatPage';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';
import SymptomsPage from './pages/SymptomsPage';
import AppLayout from './components/layout/AppLayout';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <SplashScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <SplashScreen />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

function SplashScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-pink-500 to-rose-500 flex items-center justify-center">
      <div className="text-center text-white animate-fade-in">
        <div className="text-6xl mb-4 animate-float">🌸</div>
        <h1 className="text-3xl font-display font-bold">MamaLine</h1>
        <p className="mt-2 opacity-80 font-amharic">ማማላይን</p>
        <div className="mt-6 flex justify-center gap-1">
          {[0,1,2].map(i => (
            <div key={i} className="w-2 h-2 bg-white rounded-full animate-pulse" 
                 style={{animationDelay: `${i * 0.2}s`}} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster 
            position="top-center"
            toastOptions={{
              duration: 4000,
              style: { borderRadius: '12px', fontFamily: 'Nunito, sans-serif' }
            }}
          />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            
            {/* Protected routes */}
            <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="pregnancy-setup" element={<PregnancySetupPage />} />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route path="medications" element={<MedicationsPage />} />
              <Route path="education" element={<EducationPage />} />
              <Route path="education/:id" element={<ArticlePage />} />
              <Route path="map" element={<MapPage />} />
              <Route path="chat" element={<ChatPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="symptoms" element={<SymptomsPage />} />
            </Route>
            
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
