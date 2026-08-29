import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Send, 
  KeyRound, 
  ArrowLeft, 
  Check, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const tokenParam = searchParams.get('token');

  // Si viene con un token por la URL entra directo al Paso 2
  const [step, setStep] = useState(tokenParam ? 2 : 1);
  const [token, setToken] = useState(tokenParam || '');
  
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();

  // Validaciones dinámicas de contraseña para el checklist visual
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>_]/.test(newPassword);

  // PASO 1: Enviar solicitud de restablecimiento al backend
  const handleSendInstructions = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.includes('@')) {
      setErrorMsg('Por favor, ingresa un correo electrónico válido');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/auth/forgot-password', {
        correo: email
      });

      // Si el backend entrega el link directo (desarrollo o redirección)
      if (response.data && response.data.reset_link_dev) {
        const tokenExtraido = response.data.reset_link_dev.split('token=')[1];
        if (tokenExtraido) {
          setToken(tokenExtraido);
        }
      }

      // Avanzar al Paso 2
      setStep(2);
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'Error al procesar la solicitud.');
    } finally {
      setLoading(false);
    }
  };

  // PASO 2: Guardar nueva contraseña en MongoDB Atlas
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden');
      return;
    }

    if (!hasMinLength || !hasUppercase || !hasLowercase || !hasNumber || !hasSpecialChar) {
      setErrorMsg('La contraseña no cumple con todos los requisitos de seguridad');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token: token,
        password: newPassword
      });

      alert('¡Contraseña actualizada con éxito!');
      navigate('/login');
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'El enlace ha expirado o es inválido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f9f6] flex flex-col justify-between items-center p-6 py-8 font-sans text-slate-800">
      <div className="w-full max-w-sm my-auto space-y-5">
        
        {/* LOGO SUPERIOR Y SUBTÍTULO CON IMAGEN PNG */}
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

        {/* TARJETA BLANCA DE RECUPERACIÓN */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-5">
          
          {/* Mensaje de Error global */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* PASO 1: Solicitar correo */}
          {step === 1 && (
            <div>
              <div className="text-center mb-5 space-y-1">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-1">
                  <Mail size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 leading-tight">Recuperar contraseña</h2>
                <p className="text-[11px] text-slate-500 font-medium">
                  Ingresa el correo asociado a tu cuenta y te enviaremos las instrucciones para restablecer tu contraseña.
                </p>
              </div>

              <form onSubmit={handleSendInstructions} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                    Correo institucional <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                      <Mail size={16} />
                    </div>
                    <input
                      type="email"
                      placeholder="ejemplo@ug.edu.ec"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-11 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold py-2.5 rounded-xl shadow-xs transition-all text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98"
                >
                  <Send size={15} />
                  <span>{loading ? 'Verificando correo...' : 'Enviar instrucciones'}</span>
                </button>
              </form>

              <div className="mt-4 bg-emerald-50/60 border border-emerald-100/80 p-3 rounded-xl flex items-start gap-2.5 text-[11px] text-slate-600">
                <HelpCircle size={16} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                <p>Si existe una cuenta asociada al correo ingresado, se procesará la solicitud para restablecer tu contraseña.</p>
              </div>

              <div className="text-center mt-5 pt-3 border-t border-slate-100">
                <Link to="/login" className="text-xs font-bold text-emerald-700 hover:underline flex items-center justify-center gap-1">
                  <ArrowLeft size={14} /> Volver al inicio de sesión
                </Link>
              </div>
            </div>
          )}

          {/* PASO 2: Crear nueva contraseña */}
          {step === 2 && (
            <div>
              <div className="text-center mb-5 space-y-1">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-1">
                  <KeyRound size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 leading-tight">Crear nueva contraseña</h2>
                <p className="text-[11px] text-slate-500 font-medium">
                  Ingresa tu nueva contraseña para tu cuenta en AulaCheck EC. Asegúrate de que sea segura.
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
                {/* Nueva Contraseña */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                    Nueva contraseña <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Ingresa tu nueva contraseña"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-11 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirmar Nueva Contraseña */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                    Confirmar nueva contraseña <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Repite tu nueva contraseña"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-11 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Checklist de Seguridad */}
                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/80 text-[11px] space-y-1.5">
                  <p className="font-bold text-slate-800 mb-1.5">Tu contraseña debe contener:</p>
                  <div className="grid grid-cols-1 gap-1 text-[11px]">
                    <span className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      <Check size={13} className={hasMinLength ? 'text-emerald-600' : 'text-slate-300'} /> Mínimo 8 caracteres
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      <Check size={13} className={hasNumber ? 'text-emerald-600' : 'text-slate-300'} /> Al menos un número (0-9)
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasUppercase ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      <Check size={13} className={hasUppercase ? 'text-emerald-600' : 'text-slate-300'} /> Al menos una mayúscula (A-Z)
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasLowercase ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      <Check size={13} className={hasLowercase ? 'text-emerald-600' : 'text-slate-300'} /> Al menos una minúscula (a-z)
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasSpecialChar ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      <Check size={13} className={hasSpecialChar ? 'text-emerald-600' : 'text-slate-300'} /> Un carácter especial (!@#$%^&*)
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold py-2.5 rounded-xl shadow-xs transition-all text-xs cursor-pointer disabled:opacity-50 active:scale-98"
                >
                  {loading ? 'Actualizando...' : 'Actualizar contraseña'}
                </button>
              </form>

              <div className="text-center mt-5 pt-3 border-t border-slate-100">
                <Link to="/login" className="text-xs font-bold text-emerald-700 hover:underline flex items-center justify-center gap-1">
                  <ArrowLeft size={14} /> Volver al inicio de sesión
                </Link>
              </div>
            </div>
          )}

        </div>

        {/* Aviso de Ayuda */}
        <div className="p-3.5 bg-emerald-50/60 border border-emerald-100/80 rounded-2xl flex items-start gap-3 text-slate-600">
          <HelpCircle size={16} className="text-emerald-700 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-slate-500 font-medium">
            ¿Necesitas ayuda? Si sigues teniendo problemas para acceder a tu cuenta, comunícate con tu docente o administrador del sistema.
          </p>
        </div>
      </div>

      {/* Footer Inferior */}
      <footer className="flex gap-6 text-[11px] text-slate-400 font-medium pt-4">
        <span>🔒 Seguro</span>
        <span>🔑 Privado</span>
        <span>🎓 Educativo</span>
        <span>✅ Confiable</span>
      </footer>
    </div>
  );
}