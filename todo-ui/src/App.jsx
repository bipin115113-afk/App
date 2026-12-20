import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Pages/login';
import Signup from './Pages/signup';
import Dashboard from './Pages/dashboard';
import { AuthContext, AuthProvider } from './Context/authContext';

function ProtectedRoute({ children }) {
  const {user, authLoading} = React.useContext(AuthContext);
  if (authLoading) return <p role="status">Restoring session...</p>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}