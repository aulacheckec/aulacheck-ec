import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Mail, 
  ShieldCheck, 
  Lock, 
  Edit2, 
  Save, 
  Calendar, 
  Clock, 
  FileText, 
  CheckCircle2, 
  Database, 
  Info 
} from 'lucide-react';

export default function Perfil() {
  const { user } = useAuth();

  const [editingNames, setEditingNames] = useState(false);
  const [nombres, setNombres] = useState(user?.nombres || 'bryan');
  const [apellidos, setApellidos] = useState(user?.apellidos || 'asitimbay');

  // Estados para cambio de contraseña
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSaveNames = () => {
    setEditingNames(false);
    alert('Nombres y apellidos actualizados correctamente.');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }
    alert('Contraseña actualizada con éxito.');
    setShowPasswordModal(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <MainLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Encabezado */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mi perfil</h1>
          <p className="text-sm text-slate-500 mt-1">Consulta y administra tu información personal y de seguridad.</p>
        </div>

        {/* Sección 1: Información de la cuenta */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <User className="text-emerald-600" size={20} />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Información de la cuenta</h2>
            </div>
            {!editingNames ? (
              <button 
                onClick={() => setEditingNames(true)}
                className="px-3 py-1.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Edit2 size={14} /> Editar nombres y apellidos
              </button>
            ) : (
              <button 
                onClick={handleSaveNames}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Save size={14} /> Guardar cambios
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Nombres */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nombres</label>
              <input
                type="text"
                value={nombres}
                disabled={!editingNames}
                onChange={(e) => setNombres(e.target.value)}
                className={`w-full p-2.5 rounded-xl border ${editingNames ? 'bg-white border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20' : 'bg-slate-50 border-slate-200 text-slate-700 font-semibold'}`}
              />
            </div>

            {/* Apellidos */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Apellidos</label>
              <input
                type="text"
                value={apellidos}
                disabled={!editingNames}
                onChange={(e) => setApellidos(e.target.value)}
                className={`w-full p-2.5 rounded-xl border ${editingNames ? 'bg-white border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20' : 'bg-slate-50 border-slate-200 text-slate-700 font-semibold'}`}
              />
            </div>

            {/* Correo institucional (Bloqueado) */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Correo institucional</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="email"
                  value={user?.correo || 'basitimbay@ug.edu.ec'}
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Este es el correo con el que accedes a AulaCheck EC.</p>
            </div>

            {/* Rol (Bloqueado) */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Rol en el sistema</label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  value={user?.rol || 'Estudiante'}
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-600 font-bold cursor-not-allowed"
                />
                <Lock className="absolute right-3 top-2.5 text-slate-400" size={14} />
              </div>
            </div>

            {/* Fecha de Registro */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Fecha de registro</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  value="09/08/2026"
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
                />
              </div>
            </div>

            {/* Último Acceso */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Último acceso</label>
              <div className="relative">
                <Clock className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  value="09/08/2026 17:35"
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sección 2: Seguridad y Resumen de Actividad */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Bloque Seguridad */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Lock className="text-emerald-600" size={18} />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Seguridad</h3>
            </div>
            <p className="text-xs text-slate-500">Mantén tu cuenta segura actualizando tu contraseña periódicamente.</p>
            <button 
              onClick={() => setShowPasswordModal(true)}
              className="w-full py-2.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Lock size={14} /> Cambiar contraseña
            </button>
          </div>

          {/* Bloque Resumen de Actividad */}
          <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText className="text-emerald-600" size={18} />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Resumen de actividad</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                <FileText className="mx-auto text-emerald-600 mb-1" size={20} />
                <span className="text-xl font-bold text-slate-900 block">0</span>
                <span className="text-[11px] text-slate-500 font-medium">Verificaciones totales</span>
              </div>

              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                <Clock className="mx-auto text-blue-600 mb-1" size={20} />
                <span className="text-xl font-bold text-slate-900 block">0</span>
                <span className="text-[11px] text-slate-500 font-medium">En proceso</span>
              </div>

              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                <CheckCircle2 className="mx-auto text-emerald-600 mb-1" size={20} />
                <span className="text-xl font-bold text-slate-900 block">0</span>
                <span className="text-[11px] text-slate-500 font-medium">Completadas</span>
              </div>

              <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100">
                <Database className="mx-auto text-purple-600 mb-1" size={20} />
                <span className="text-xl font-bold text-slate-900 block">0</span>
                <span className="text-[11px] text-slate-500 font-medium">Evidencias registradas</span>
              </div>
            </div>
          </div>
        </div>

        {/* Nota Educativa */}
        <div className="p-4 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-start gap-3 text-xs text-blue-900">
          <Info size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <p><strong>Recuerda:</strong> Nunca compartas tu contraseña ni tu correo institucional. AulaCheck EC no te solicitará tus credenciales por ningún medio.</p>
        </div>

        {/* Modal de Cambio de Contraseña */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-2">Cambiar contraseña</h3>
              
              <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contraseña actual</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nueva contraseña</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Confirmar nueva contraseña</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm cursor-pointer"
                  >
                    Actualizar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </MainLayout>
  );
}