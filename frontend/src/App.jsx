import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import MisVerificaciones from './pages/MisVerificaciones';
import NuevaVerificacion from './pages/NuevaVerificacion';
import GestionUsuarios from './pages/GestionUsuarios';
import DetalleUsuario from './pages/DetalleUsuario';
import DetalleVerificacionDocente from './pages/DetalleVerificacionDocente';
import RepositorioEvidencias from './pages/RepositorioEvidencias';
import Perfil from './pages/Perfil';
import GuiaVerificacion from './pages/GuiaVerificacion';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 🌐 RUTAS PÚBLICAS */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          
          {/* Rutas de recuperación de contraseña */}
          <Route path="/recuperar-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ForgotPassword />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* 🔒 RUTAS PROTEGIDAS GENERALES (Cualquier usuario autenticado) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/mis-verificaciones" element={<MisVerificaciones />} />
            <Route path="/nueva-verificacion" element={<NuevaVerificacion />} />
            <Route path="/repositorio-evidencias" element={<RepositorioEvidencias />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/guia-verificacion" element={<GuiaVerificacion />} />
          </Route>

          {/* 🔒 RUTAS EXCLUSIVAS PARA DOCENTE Y ADMINISTRADOR */}
          <Route element={<ProtectedRoute allowedRoles={['Docente', 'Administrador']} />}>
            <Route path="/docente/verificaciones/:id" element={<DetalleVerificacionDocente />} />
          </Route>

          {/* 🔒 RUTAS EXCLUSIVAS SOLO PARA ADMINISTRADOR */}
          <Route element={<ProtectedRoute allowedRoles={['Administrador']} />}>
            <Route path="/admin/usuarios" element={<GestionUsuarios />} />
            <Route path="/admin/usuarios/:id" element={<DetalleUsuario />} />
          </Route>

          {/* Redirección por defecto si escribe cualquier otra ruta inexistente */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}