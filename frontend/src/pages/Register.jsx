import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, GraduationCap, UserCheck, AlertCircle } from 'lucide-react';
import api from '../api/axios';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    email: '',
    rol: 'Estudiante',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);

    try {
      // Petición real de registro a Flask
      const response = await api.post('/auth/register', {
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        correo: formData.email,
        rol: formData.rol,
        password: formData.password
      });

      if (response.status === 201) {
        alert('Cuenta creada exitosamente. Ahora puedes iniciar sesión.');
        navigate('/login');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setErrorMsg(err.response.data.error);
      } else {
        setErrorMsg('Error de conexión con el servidor al registrar cuenta.');
      }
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

        {/* TARJETA BLANCA DE REGISTRO */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-5">
          
          <div className="text-center space-y-1">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-1">
              <UserCheck size={20} />
            </div>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">Crear cuenta</h2>
            <p className="text-[11px] text-slate-500 font-medium">Completa tus datos institucionales para registrarte</p>
          </div>

          {/* Alerta de Error */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Nombres y Apellidos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                  Nombres <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    placeholder="Tus nombres"
                    value={formData.nombres}
                    onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                    className="w-full pl-11 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                  Apellidos <span className="text-rose-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    placeholder="Tus apellidos"
                    value={formData.apellidos}
                    onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                    className="w-full pl-11 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Correo institucional */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                Correo electrónico <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  placeholder="ejemplo@ug.edu.ec"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-11 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                  required
                />
              </div>
            </div>

            {/* Selección de Rol (Solo Estudiante y Docente) */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                Rol <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center z-10">
                  <GraduationCap size={16} />
                </div>
                <select
                  value={formData.rol}
                  onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                  className="w-full pl-11 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 cursor-pointer"
                >
                  <option value="Estudiante">Estudiante</option>
                  <option value="Docente">Docente</option>
                </select>
              </div>
            </div>

            {/* Contraseñas */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                Contraseña <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Crea una contraseña"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-11 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                  required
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

            <div>
              <label className="block font-bold text-slate-700 mb-1.5 text-[11px]">
                Confirmar contraseña <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400 border-r border-slate-200 pr-2 flex items-center justify-center">
                  <Lock size={16} />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirma tu contraseña"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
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

            {/* Checkbox Términos */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={formData.acceptTerms}
                onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer accent-emerald-600"
                required
              />
              <label htmlFor="terms" className="text-[11px] text-slate-600 leading-tight cursor-pointer select-none">
                Acepto las <a href="#" className="text-emerald-700 font-bold hover:underline">condiciones de uso</a> y el tratamiento de datos necesarios para utilizar AulaCheck EC.
              </label>
            </div>

            {/* Botón Crear Cuenta */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold py-2.5 rounded-xl shadow-xs transition-all text-xs cursor-pointer disabled:opacity-50 active:scale-98"
            >
              {loading ? 'Registrando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <div className="text-center mt-5 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-600 font-medium">
              ¿Ya tiene una cuenta?{' '}
              <Link to="/login" className="font-bold text-emerald-700 hover:underline">
                Iniciar sesión
              </Link>
            </p>
          </div>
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