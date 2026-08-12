import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, Mail, Lock, User, Eye, EyeOff, GraduationCap, UserCheck, AlertCircle } from 'lucide-react';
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
        alert('Cuenta creada exitosamente en MongoDB. Ahora puedes iniciar sesión.');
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
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between items-center p-6 py-8">
      <div className="w-full max-w-lg my-auto">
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

        {/* Tarjeta de Registro */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <UserCheck size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Crear cuenta</h2>
            <p className="text-sm text-slate-500 mt-1">Completa los datos para registrarte</p>
          </div>

          {/* Alerta de Error */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={16} className="flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nombres y Apellidos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombres <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder="Ingresa tus nombres"
                    value={formData.nombres}
                    onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Apellidos <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    placeholder="Ingresa tus apellidos"
                    value={formData.apellidos}
                    onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Correo institucional */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correo electrónico <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  type="email"
                  placeholder="ejemplo@ug.edu.ec"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  required
                />
              </div>
            </div>

            {/* Selección de Rol */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rol <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-3 text-slate-400" size={18} />
                <select
                  value={formData.rol}
                  onChange={(e) => setFormData({ ...formData, rol: e.target.value })}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                >
                  <option value="Estudiante">Estudiante</option>
                  <option value="Docente">Docente</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>
            </div>

            {/* Contraseñas */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contraseña <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Crea una contraseña"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirmar contraseña <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirma tu contraseña"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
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

            {/* Checkbox Términos */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={formData.acceptTerms}
                onChange={(e) => setFormData({ ...formData, acceptTerms: e.target.checked })}
                className="mt-1 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                required
              />
              <label htmlFor="terms" className="text-xs text-slate-600 leading-tight">
                Acepto las <a href="#" className="text-emerald-700 font-semibold underline">condiciones de uso</a> y el tratamiento de datos necesarios para utilizar AulaCheck EC.
              </label>
            </div>

            {/* Botón Crear Cuenta */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all text-sm mt-3 cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Registrando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <div className="text-center mt-6">
            <p className="text-xs text-slate-500">
              ¿Ya tiene una cuenta?{' '}
              <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
                Iniciar sesión
              </Link>
            </p>
          </div>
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