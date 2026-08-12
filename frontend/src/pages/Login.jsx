import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  CheckCircle2, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle,
  X,
  Send,
  HelpCircle
} from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { loginUser } = useAuth();

  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  // Conexión real con el Backend Flask para restablecimiento de contraseña
  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setSendingForgot(true);
    setForgotMsg('');

    try {
      const response = await api.post('/auth/forgot-password', {
        correo: forgotEmail
      });

      if (response.data.reset_link_dev) {
        // Redirección directa al formulario de ingreso de nueva clave
        window.location.href = response.data.reset_link_dev;
      } else {
        setForgotMsg(response.data.message || `Se han enviado las instrucciones a ${forgotEmail}`);
      }
    } catch (error) {
      alert(error.response?.data?.error || 'Error al procesar la solicitud.');
    } finally {
      setSendingForgot(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full space-y-6">
        
        {/* LOGO E IDENTIDAD VISUAL DE AULACHECK EC */}
        <div className="flex flex-col items-center text-center space-y-2 pb-2">
          <div className="flex items-center gap-3">
            {/* Ícono estilizado verde de burbuja con check */}
            <div className="w-11 h-11 bg-emerald-700 text-white rounded-2xl flex items-center justify-center shadow-md">
              <CheckCircle2 size={28} strokeWidth={2.5} />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-black tracking-tight text-emerald-900 leading-none">
                AulaCheck <span className="text-emerald-700">EC</span>
              </h1>
              <p className="text-[11px] font-semibold text-slate-500 mt-1">
                Verificación guiada de afirmaciones
              </p>
            </div>
          </div>
        </div>

        {/* Subtítulo de Inicio de Sesión */}
        <div className="border-t border-slate-100 pt-4 text-center">
          <h2 className="text-xl font-bold text-slate-900">Iniciar sesión</h2>
          <p className="text-xs text-slate-500 mt-1">Ingrese sus credenciales institucionales para continuar</p>
        </div>

        {/* Mensaje de Error */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle size={16} className="flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Correo institucional</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="usuario@ug.edu.ec"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-700">Contraseña</label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(correo);
                  setForgotMsg('');
                  setShowForgotModal(true);
                }}
                className="text-[11px] text-emerald-600 font-bold hover:underline cursor-pointer"
              >
                ¿Olvidó su contraseña?
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer"
          >
            {loading ? 'Verificando...' : 'Ingresar'}
          </button>
        </form>

        {/* Pie de página */}
        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          ¿No tiene una cuenta?{' '}
          <Link to="/registro" className="text-emerald-600 font-bold hover:underline">
            Registrarse
          </Link>
        </div>

      </div>

      {/* MODAL DE RECUPERACIÓN DE CONTRASEÑA */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-3xl max-w-sm w-full border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="text-emerald-600" size={20} />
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
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm cursor-pointer flex items-center gap-1.5"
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