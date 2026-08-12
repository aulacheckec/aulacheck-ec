import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  PlusCircle, 
  FileCheck, 
  BookOpen, 
  Database, 
  User, 
  LogOut, 
  CheckCircle2,
  Users
} from 'lucide-react';

export default function Sidebar({ userRole = 'estudiante' }) {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 bg-[#0a192f] text-white min-h-screen flex flex-col justify-between p-4 shadow-xl select-none">
      <div>
        {/* Logo Principal */}
        <div className="flex items-center gap-3 px-2 py-4 border-b border-slate-700/60 mb-6">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none text-white">AulaCheck EC</h1>
            <span className="text-xs text-slate-400">Verificación guiada</span>
          </div>
        </div>

        {/* Botón Nueva Verificación */}
        <Link
          to="/nueva-verificacio"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-md mb-6"
        >
          <PlusCircle size={18} />
          <span>Nueva verificación</span>
        </Link>

        {/* Navegación Principal */}
        <nav className="space-y-1">
          {/* Vistas comunes o de estudiante */}
          <Link
            to="/mis-verificaciones"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive('/mis-verificaciones')
                ? 'bg-blue-600/20 text-blue-400 font-semibold'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <FileCheck size={18} />
            <span>Mis verificaciones</span>
          </Link>

          <Link
            to="/guia"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive('/guia')
                ? 'bg-blue-600/20 text-blue-400 font-semibold'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <BookOpen size={18} />
            <span>Guía de verificación</span>
          </Link>

          <Link
            to="/repositorio-evidencias"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive('/repositorio-evidencias')
                ? 'bg-blue-600/20 text-blue-400 font-semibold'
                : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
            }`}
          >
            <Database size={18} />
            <span>Repositorio de evidencias</span>
          </Link>

          {/* Menú Administrativo (Solo si es admin) */}
          {userRole === 'admin' && (
            <div className="pt-4 mt-4 border-t border-slate-700/60">
              <span className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Administración
              </span>
              <Link
                to="/admin/usuarios"
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mt-2 transition-all ${
                  isActive('/admin/usuarios')
                    ? 'bg-emerald-600/20 text-emerald-400 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <Users size={18} />
                <span>Gestión de usuarios</span>
              </Link>
            </div>
          )}
        </nav>
      </div>

      {/* Sección Inferior de Cuenta */}
      <div className="border-t border-slate-700/60 pt-4 space-y-1">
        <span className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
          Mi cuenta
        </span>
        <Link
          to="/perfil"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-slate-800/60 hover:text-white transition-all"
        >
          <User size={18} />
          <span>Mi perfil</span>
        </Link>
        <Link
          to="/login"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-400 hover:bg-rose-500/10 transition-all"
        >
          <LogOut size={18} />
          <span>Cerrar sesión</span>
        </Link>
      </div>
    </aside>
  );
}