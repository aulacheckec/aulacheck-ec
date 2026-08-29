import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Bell, 
  User, 
  LogOut, 
  ChevronDown, 
  BookOpen, 
  Database, 
  Plus, 
  Users,
  ClipboardCheck
} from 'lucide-react';

export default function MainLayout({ children }) {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Valores dinámicos del usuario logueado
  const nombreMostrar = user ? `${user.nombres} ${user.apellidos}`.trim() : 'María Estudiante';
  const rolMostrar = user?.rol || 'Estudiante';
  const iniciales = user && user.nombres 
    ? (user.nombres[0] + (user.apellidos ? user.apellidos[0] : '')).toUpperCase() 
    : 'ME';

  // Cerrar el dropdown del perfil al hacer clic fuera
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
    if (logoutUser) logoutUser();
    navigate('/login');
  };

  // Evaluar estado activo de las opciones
  const getNavClass = (path) => {
    const active = location.pathname === path;
    if (active) {
      return 'bg-[#0f3575] text-white font-bold border border-blue-400/30 shadow-xs';
    }
    return 'text-slate-300 hover:bg-white/5 hover:text-white font-semibold';
  };

  return (
    <div className="min-h-screen bg-[#f4f9f6] flex font-sans antialiased text-slate-800">
      
      {/* SIDEBAR NAVEGACIÓN LATERAL (AZUL MOCKUP) */}
      <aside className="w-64 bg-[#030919] text-white flex flex-col justify-between p-4 flex-shrink-0 min-h-screen border-r border-slate-900 select-none">
        
        {/* BLOQUE SUPERIOR */}
        <div className="space-y-5">
          
          {/* LOGO OFICIAL EN IMAGEN PNG Y TÍTULO */}
          <Link to="/mis-verificaciones" className="flex items-center gap-3 px-1 pt-1">
            <img 
              src="/logo.png" 
              alt="AulaCheck EC" 
              className="h-10 w-auto object-contain bg-white/10 p-1 rounded-xl flex-shrink-0"
            />
            <div>
              <h2 className="font-extrabold text-white text-base leading-none tracking-tight">AulaCheck EC</h2>
              <span className="text-[10px] font-medium text-slate-400 block mt-1">Verificación guiada de afirmaciones</span>
            </div>
          </Link>

          {/* BOTÓN NUEVA VERIFICACIÓN (AZUL VIBRANTE) */}
          <Link
            to="/nueva-verificacion"
            className="w-full py-2.5 px-4 bg-[#0052cc] hover:bg-[#0043a8] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-xs transition-all shadow-sm cursor-pointer active:scale-98"
          >
            <Plus size={18} /> 
            <span>Nueva verificación</span>
          </Link>

          {/* MENÚ PRINCIPAL */}
          <nav className="space-y-1 text-xs">
            <Link 
              to="/mis-verificaciones" 
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${getNavClass('/mis-verificaciones')}`}
            >
              <ClipboardCheck size={18} />
              <span>Mis verificaciones</span>
            </Link>

            <Link 
              to="/guia-verificacion" 
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${getNavClass('/guia-verificacion')}`}
            >
              <BookOpen size={18} />
              <span>Guía de verificación</span>
            </Link>

            <Link 
              to="/repositorio-evidencias" 
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${getNavClass('/repositorio-evidencias')}`}
            >
              <Database size={18} />
              <span>Repositorio de evidencias</span>
            </Link>

            {/* VISTA ADMINISTRACIÓN */}
            {rolMostrar === 'Administrador' && (
              <div className="pt-3 border-t border-slate-800/80 mt-2">
                <span className="px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">
                  Administración
                </span>
                <Link 
                  to="/admin/usuarios" 
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    location.pathname.startsWith('/admin')
                      ? 'bg-purple-900/50 text-purple-200 font-bold border border-purple-500/30'
                      : 'text-purple-300 hover:bg-purple-900/30 hover:text-purple-100'
                  }`}
                >
                  <Users size={18} /> 
                  <span>Gestión de usuarios</span>
                </Link>
              </div>
            )}
          </nav>

          {/* SECCIÓN MI CUENTA */}
          <div className="pt-3 border-t border-slate-800/80 space-y-1">
            <span className="px-3 text-[10px] uppercase font-bold text-slate-500 tracking-wider block mb-1">
              MI CUENTA
            </span>

            <Link 
              to="/perfil" 
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${getNavClass('/perfil')}`}
            >
              <User size={18} />
              <span>Mi perfil</span>
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-xs font-semibold text-left cursor-pointer"
            >
              <LogOut size={18} />
              <span>Cerrar sesión</span>
            </button>
          </div>

        </div>

        {/* BLOQUE INFERIOR CON ILUSTRACIÓN ARQUITECTÓNICA Y FOOTER */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          
          {/* ILUSTRACIÓN ARQUITECTURA SILUETA */}
          <div className="w-full flex justify-center opacity-25 py-1">
            <svg className="w-48 h-16 text-slate-300" viewBox="0 0 200 60" fill="currentColor">
              <path d="M10 50 L10 40 L20 40 L20 50 Z M25 50 L25 30 L35 30 L35 50 Z M40 50 L40 20 L50 10 L60 20 L60 50 Z M65 50 L65 35 L75 35 L75 50 Z M85 50 L85 15 L95 5 L105 15 L105 50 Z M110 50 L110 30 L120 30 L120 50 Z M130 50 L130 25 L140 20 L150 25 L150 50 Z M155 50 L155 35 L165 35 L165 50 Z M170 50 L170 40 L180 40 L180 50 Z" />
            </svg>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed font-normal px-1">
            AulaCheck EC promueve el pensamiento crítico y el acceso a información confiable.
          </p>

          <span className="text-[10px] text-slate-500 block font-medium px-1">
            Versión 1.0.0
          </span>
        </div>

      </aside>

      {/* ÁREA DE CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* HEADER SUPERIOR STICKY */}
        <header className="bg-white border-b border-slate-200/80 px-8 py-3.5 flex items-center justify-end gap-4 sticky top-0 z-30 shadow-2xs">
          
          {/* BOTÓN NOTIFICACIONES */}
          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all relative cursor-pointer">
            <Bell size={18} />
            <span className="w-2 h-2 bg-blue-600 rounded-full absolute top-2 right-2"></span>
          </button>

          <div className="h-4 w-px bg-slate-200"></div>

          {/* PERFIL DEL USUARIO CON DROPDOWN */}
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2.5 hover:bg-slate-50 p-1.5 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-200"
            >
              <div className="w-8 h-8 rounded-full bg-[#0052cc] text-white font-extrabold flex items-center justify-center text-xs shadow-2xs">
                {iniciales}
              </div>
              <span className="text-xs font-bold text-slate-800 hidden sm:block capitalize">
                {nombreMostrar}
              </span>
              <ChevronDown size={14} className={`text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* CONTENIDO DROPDOWN */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-2xl shadow-xl py-2 z-50 text-xs animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/50">
                  <p className="font-bold text-slate-800 capitalize">{nombreMostrar}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.correo || 'estudiante@ug.edu.ec'}</p>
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

        </header>

        {/* CONTENIDO DE LA PÁGINA */}
        <main className="p-8 flex-1 overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
}