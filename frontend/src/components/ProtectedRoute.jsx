import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  // Mientras carga la sesión activa desde el almacenamiento local
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 1. Si no hay usuario autenticado, redirigir al login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si se especificaron roles permitidos y el rol del usuario no está incluido
  if (allowedRoles && !allowedRoles.includes(user.rol)) {
    return <Navigate to="/mis-verificaciones" replace />;
  }

  // 3. Si todo está correcto, renderiza la vista solicitada
  return <Outlet />;
}