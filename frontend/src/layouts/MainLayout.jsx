import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Bell, 
  User, 
  LogOut, 
  ChevronDown, 
  CheckCircle2, 
  BookOpen, 
  Database, 
  PlusCircle, 
  Users,
  LayoutDashboard
} from 'lucide-react';

export default function MainLayout({ children }) {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Valores dinámicos del usuario logueado
  const nombreMostrar = user ? `${user.nombres} ${user.apellidos}`.trim() : 'Usuario';
  const rolMostrar = user?.rol || 'Estudiante';
  const iniciales = user && user.nombres 
    ? (user.nombres[0] + (user.apellidos ? user.apellidos[0] : '')).toUpperCase() 
    : 'UC';

  // Cerrar el dropdown del perfil al hacer clic fuera de él
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  // Función para evaluar la clase activa en los botones de navegación
  const isActive = (path) => {
    return location.pathname === path 
      ? 'bg-emerald-600 text-white font-bold shadow-md' 
      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 font-semibold';
  };

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans antialiased">
      {/* Sidebar de Navegación Lateral */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col justify-between p-4 flex-shrink-0 min-h-screen border-r border-slate-800">
        <div className="space-y-6">
          {/* Logo Principal */}
          <Link to="/mis-verificaciones" className="flex items-center gap-3 px-2 py-1">
            <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-lg">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h2 className="font-extrabold text-white text-lg leading-none tracking-tight">AulaCheck EC</h2>
              <span className="text-[11px] font-medium text-emerald-400">Verificación guiada</span>
            </div>
          </Link>

          {/* Botón Acción Principal: Nueva Verificación */}
          <Link
            to="/nueva-verificacio"
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-all shadow-md cursor-pointer active:scale-98"
          >
            <PlusCircle size={16} /> Nueva verificación
          </Link>

          {/* Menú de Opciones */}
          <nav className="space-y-1.5 text-xs">
            <Link 
              to="/mis-verificaciones" 
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${isActive('/mis-verificaciones')}`}
            >
              <LayoutDashboard size={16} /> Mis verificaciones
            </Link>

            <Link 
              to="/guia" 
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${isActive('/guia')}`}
            >
              <BookOpen size={16} /> Guía de verificación
            </Link>

            <Link 
              to="/repositorio-evidencias" 
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${isActive('/repositorio-evidencias')}`}
            >
              <Database size={16} /> Repositorio de evidencias
            </Link>

            {/* Vista condicional solo visible para Administradores */}
            {rolMostrar === 'Administrador' && (
              <div className="pt-3 border-t border-slate-800/80 mt-3">
                <span className="px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">
                  Administración
                </span>
                <Link 
                  to="/admin/usuarios" 
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                    location.pathname.startsWith('/admin')
                      ? 'bg-purple-600 text-white font-bold shadow-md'
                      : 'text-purple-300 hover:bg-purple-900/40 hover:text-purple-100 font-semibold'
                  }`}
                >
                  <Users size={16} /> Gestión de usuarios
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* Footer Inferior de la Sidebar */}
        <div className="p-3 bg-slate-800/50 rounded-2xl text-[11px] text-slate-400 border border-slate-800/80 space-y-0.5">
          <p className="font-bold text-slate-300">Universidad de Guayaquil</p>
          <p className="text-[10px] text-slate-500">AulaCheck EC — v1.0.0</p>
        </div>
      </aside>

      {/* Área de Contenido Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Cabecera Superior (Header Sticky) */}
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200 px-8 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="text-xs text-slate-500 font-medium">
            Universidad de Guayaquil — <span className="font-bold text-slate-800">Plataforma AulaCheckEC</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Botón Notificaciones */}
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all relative cursor-pointer">
              <Bell size={18} />
              <span className="w-2 h-2 bg-emerald-500 rounded-full absolute top-1.5 right-1.5 ring-2 ring-white"></span>
            </button>

            <div className="h-4 w-px bg-slate-200"></div>

            {/* Perfil del Usuario y Dropdown Desplegable */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 hover:bg-slate-50 p-1.5 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-200"
              >
                <div className="w-9 h-9 bg-emerald-100 text-emerald-800 font-extrabold rounded-full flex items-center justify-center text-xs shadow-inner">
                  {iniciales}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-slate-800 leading-tight capitalize">{nombreMostrar}</p>
                  <span className="text-[11px] font-semibold text-emerald-700 block">{rolMostrar}</span>
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Contenido del Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50">
                    <p className="font-bold text-slate-800 capitalize">{nombreMostrar}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user?.correo}</p>
                  </div>

                  <div className="py-1">
                    <Link 
                      to="/perfil" 
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      <User size={14} className="text-slate-500" /> Mi perfil
                    </Link>
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 font-semibold text-left cursor-pointer transition-colors"
                    >
                      <LogOut size={14} /> Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Contenido Dinámico de la Página */}
        <main className="p-8 flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}