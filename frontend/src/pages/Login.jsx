import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle,
  X,
  Send,
  HelpCircle,
  LogIn,
  Info
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Estados para el Modal de Recuperar Contraseña
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [sendingForgot, setSendingForgot] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        correo,
        password
      });

      if (response.data && response.data.token) {
        loginUser(response.data.user, response.data.token);

        if (response.data.user.rol === 'Administrador') {
          navigate('/admin/usuarios');
        } else {
          navigate('/mis-verificaciones');
        }
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        setErrorMsg(error.response.data.error);
      } else {
        setErrorMsg('Error de conexión con el servidor.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setSendingForgot(true);
    setForgotMsg('');

    try {
      const response = await api.post('/auth/forgot-password', {
        correo: forgotEmail
      });

      if (response.data.reset_link_dev) {
        window.location.href = response.data.reset_link_dev;
      } else {
        setForgotMsg(response.data.message || `Se han enviado las instrucciones a ${forgotEmail}`);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'Error al procesar la solicitud.');
    } finally {
      setSendingForgot(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f9f6] flex flex-col items-center justify-center p-4 font-sans text-slate-800">
      
      {/* CONTENEDOR PRINCIPAL */}
      <div className="w-full max-w-sm space-y-5">

        {/* LOGO SUPERIOR Y SUBTÍTULO */}
        <div className="flex flex-col items-center justify-center text-center space-y-1">
          <img 
            src="/logo.png" 
            alt="AulaCheck EC" 
            className="h-14 w-auto object-contain"
          />
          <p className="text-xs font-semibold text-slate-600 tracking-tight">
            Verificación guiada de afirmaciones
          </p>
        </div>

        {/* TARJETA BLANCA DE INICIO DE SESIÓN */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-5">
          
          {/* ÍCONO Y TÍTULO */}
          <div className="flex flex-col items-center text-center space-y-1">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mb-1">
              <Lock size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">
              Iniciar sesión
            </h2>
            <p className="text-[11px] text-slate-500 font-medium">
              Accede a tu cuenta para continuar
            </p>
          </div>

          {/* MENSAJE DE ERROR */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 animate-in fade-in">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* FORMULARIO */}
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            
            {/* CORREO ELECTRÓNICO */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                Correo electrónico
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="ejemplo@ug.edu.ec"
                  className="w-full pl-11 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                />
              </div>
            </div>

            {/* CONTRASEÑA */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                Contraseña
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  className="w-full pl-11 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* RECORDAR SESIÓN */}
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer accent-emerald-600"
              />
              <label htmlFor="remember" className="text-[11px] font-semibold text-slate-600 cursor-pointer select-none">
                Recordar sesión
              </label>
            </div>

            {/* BOTÓN INICIAR SESIÓN */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 text-xs active:scale-98"
            >
              <LogIn size={16} />
              <span>{loading ? 'Verificando...' : 'Iniciar sesión'}</span>
            </button>
          </form>

        </div>

        {/* ENLACES INFERIORES FUERA DE LA TARJETA */}
        <div className="flex flex-col items-center justify-center space-y-2 text-xs pt-1">
          <button
            type="button"
            onClick={() => {
              setForgotEmail(correo);
              setForgotMsg('');
              setShowForgotModal(true);
            }}
            className="text-emerald-700 font-bold hover:underline cursor-pointer"
          >
            ¿Olvidó su contraseña?
          </button>

          <div className="text-slate-600 font-medium">
            ¿No tiene una cuenta?{' '}
            <Link to="/registro" className="text-emerald-700 font-bold hover:underline">
              Crear cuenta
            </Link>
          </div>
        </div>

        {/* BANNER INFORMATIVO UG */}
        <div className="p-3.5 bg-emerald-50/60 border border-emerald-100/80 rounded-2xl flex items-start gap-3 text-slate-600">
          <div className="p-1 bg-emerald-100/60 text-emerald-800 rounded-lg mt-0.5 flex-shrink-0">
            <Info size={16} />
          </div>
          <div className="text-[11px] leading-relaxed">
            <p className="font-bold text-slate-800">Usa tu correo institucional para registrarte.</p>
            <p className="text-slate-500 font-medium">
              AulaCheck EC es una herramienta educativa de la Universidad de Guayaquil.
            </p>
          </div>
        </div>

      </div>

      {/* MODAL DE RECUPERACIÓN DE CONTRASEÑA */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-3xl max-w-sm w-full border border-slate-100 shadow-xl space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="text-emerald-700" size={20} />
                <h3 className="text-sm font-bold text-slate-900">Restablecer contraseña</h3>
              </div>
              <button 
                onClick={() => setShowForgotModal(false)} 
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {forgotMsg ? (
              <div className="space-y-4 text-center py-2">
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-medium leading-relaxed">
                  {forgotMsg}
                </div>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  Volver al inicio de sesión
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-3 text-xs">
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Ingrese su correo electrónico institucional para enviarle las instrucciones de restablecimiento de contraseña.
                </p>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Correo institucional</label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="usuario@ug.edu.ec"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={sendingForgot}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Send size={14} />
                    <span>{sendingForgot ? 'Enviando...' : 'Enviar enlace'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}