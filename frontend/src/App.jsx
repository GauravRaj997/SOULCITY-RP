import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './hooks/useAuth';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import FactionsPage from './pages/FactionsPage';
import AdminPanel from './pages/AdminPanel';

// Components
import GangDetailPage from './components/Factions/Gangs/GangDetailPage';
import PDDetailPage from './components/Factions/PD/PDDetailPage';
import EMSDetailPage from './components/Factions/EMS/EMSDetailPage';

//Style
import './styles/globals.css';
import './styles/animations.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-soul-dark">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<HomePage />} />
              
              <Route
                path="/factions"
                element={
                  <ProtectedRoute>
                    <FactionsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/gang/:id"
                element={
                  <ProtectedRoute>
                    <GangDetailPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/department/:id"
                element={
                  <ProtectedRoute>
                    <PDDetailPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </AuthProvider>
    </Router>
  );
}

export default App;