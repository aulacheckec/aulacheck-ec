import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { 
  CheckCircle2, 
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

      alert('¡Contraseña actualizada con éxito en MongoDB Atlas!');
      navigate('/login');
    } catch (error) {
      setErrorMsg(error.response?.data?.error || 'El enlace ha expirado o es inválido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between items-center p-6 py-8">
      <div className="w-full max-w-md my-auto">
        {/* Logo Superior */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="bg-emerald-600 p-3 rounded-2xl text-white shadow-lg">
            <CheckCircle2 size={32} />
          </div>
          <div className="text-left">
            <h1 className="text-2xl font-bold text-slate-900 leading-none">AulaCheck EC</h1>
            <p className="text-xs font-medium text-emerald-700 mt-1">Verificación guiada de afirmaciones</p>
          </div>
        </div>

        {/* Tarjeta de Recuperación */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          
          {/* Mensaje de Error global */}
          {errorMsg && (
            <div className="p-3 mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* PASO 1: Solicitar correo */}
          {step === 1 && (
            <div>
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Mail size={24} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Recuperar contraseña</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Ingresa el correo asociado a tu cuenta y te enviaremos las instrucciones para restablecer tu contraseña.
                </p>
              </div>

              <form onSubmit={handleSendInstructions} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo institucional <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input
                      type="email"
                      placeholder="ejemplo@ug.edu.ec"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send size={16} />
                  <span>{loading ? 'Verificando correo...' : 'Enviar instrucciones'}</span>
                </button>
              </form>

              <div className="mt-4 bg-blue-50/70 border border-blue-100 p-3 rounded-xl flex items-start gap-2.5 text-xs text-blue-800">
                <HelpCircle size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <p>Si existe una cuenta asociada al correo ingresado, se procesará la solicitud para restablecer tu contraseña.</p>
              </div>

              <div className="text-center mt-6 pt-4 border-t border-slate-100">
                <Link to="/login" className="text-xs font-semibold text-emerald-700 hover:underline flex items-center justify-center gap-1">
                  <ArrowLeft size={14} /> Volver al inicio de sesión
                </Link>
              </div>
            </div>
          )}

          {/* PASO 2: Crear nueva contraseña */}
          {step === 2 && (
            <div>
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <KeyRound size={24} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Crear nueva contraseña</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Ingresa tu nueva contraseña para tu cuenta en AulaCheck EC. Asegúrate de que sea segura.
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* Nueva Contraseña */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nueva contraseña <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Ingresa tu nueva contraseña"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Confirmar Nueva Contraseña */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirmar nueva contraseña <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Repite tu nueva contraseña"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {/* Checklist de Seguridad */}
                <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100 text-xs space-y-1.5">
                  <p className="font-semibold text-emerald-900 mb-2">Tu contraseña debe contener:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <span className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-700 font-medium' : 'text-slate-400'}`}>
                      <Check size={14} className={hasMinLength ? 'text-emerald-600' : 'text-slate-300'} /> Mínimo 8 caracteres
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-700 font-medium' : 'text-slate-400'}`}>
                      <Check size={14} className={hasNumber ? 'text-emerald-600' : 'text-slate-300'} /> Al menos un número (0-9)
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasUppercase ? 'text-emerald-700 font-medium' : 'text-slate-400'}`}>
                      <Check size={14} className={hasUppercase ? 'text-emerald-600' : 'text-slate-300'} /> Al menos una mayúscula (A-Z)
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasSpecialChar ? 'text-emerald-700 font-medium' : 'text-slate-400'}`}>
                      <Check size={14} className={hasSpecialChar ? 'text-emerald-600' : 'text-slate-300'} /> Un carácter especial (!@#$%^&*)
                    </span>
                    <span className={`flex items-center gap-1.5 ${hasLowercase ? 'text-emerald-700 font-medium' : 'text-slate-400'}`}>
                      <Check size={14} className={hasLowercase ? 'text-emerald-600' : 'text-slate-300'} /> Al menos una minúscula (a-z)
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all text-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Guardando en MongoDB...' : 'Actualizar contraseña'}
                </button>
              </form>

              <div className="text-center mt-6 pt-4 border-t border-slate-100">
                <Link to="/login" className="text-xs font-semibold text-emerald-700 hover:underline flex items-center justify-center gap-1">
                  <ArrowLeft size={14} /> Volver al inicio de sesión
                </Link>
              </div>
            </div>
          )}

        </div>

        {/* Aviso de Ayuda */}
        <div className="mt-4 bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-start gap-2 text-xs text-slate-600">
          <HelpCircle size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" />
          <p>¿Necesitas ayuda? Si sigues teniendo problemas para acceder a tu cuenta, comunícate con tu docente o administrador del sistema.</p>
        </div>
      </div>

      {/* Footer Inferior */}
      <footer className="flex gap-8 text-xs text-slate-400 font-medium">
        <span>🔒 Seguro</span>
        <span>🔑 Privado</span>
        <span>🎓 Educativo</span>
        <span>✅ Confiable</span>
      </footer>
    </div>
  );
}