import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { 
  User, 
  Mail, 
  GraduationCap, 
  Lock, 
  Pencil, 
  Calendar, 
  FileText, 
  Clock, 
  CheckCircle2, 
  Folder, 
  Info,
  BarChart2,
  Eye,
  EyeOff
} from 'lucide-react';

export default function Perfil() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [editingNames, setEditingNames] = useState(false);
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [saving, setSaving] = useState(false);

  // MÉTRICAS DINÁMICAS INICIALIZADAS EN 0
  const [metrics, setMetrics] = useState({
    totales: 0,
    enProceso: 0,
    completadas: 0,
    evidencias: 0
  });

  // Estados para cambio de contraseña
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // ESTADOS PARA MOSTRAR/OCULTAR CONTRASEÑA CON EL OJITO
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (user) {
      setNombres(user.nombres || '');
      setApellidos(user.apellidos || '');
      fetchUserMetrics();
    }
  }, [user]);

  // CÁLCULO DINÁMICO DESDE LA BASE DE DATOS MONGODB ATLAS
  const fetchUserMetrics = async () => {
    try {
      const response = await api.get('/verifications');

      let lista = [];
      if (response.data && Array.isArray(response.data.verificaciones)) {
        lista = response.data.verificaciones;
      } else if (Array.isArray(response.data)) {
        lista = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        lista = response.data.data;
      }

      if (lista.length > 0) {
        const totales = lista.length;

        const enProceso = lista.filter(v => {
          const est = String(v.estado || v.estado_nombre || '').toLowerCase();
          return est.includes('proceso') || est.includes('borrador') || est.includes('pendiente');
        }).length;

        const completadas = lista.filter(v => {
          const est = String(v.estado || v.estado_nombre || '').toLowerCase();
          return est.includes('completad') || est.includes('finalizad') || est.includes('terminad');
        }).length;

        const evidencias = lista.reduce((acc, curr) => {
          const numEv = curr.evidencias?.length || curr.numEvidencias || (curr.evidencias_ids ? curr.evidencias_ids.length : 0);
          return acc + numEv;
        }, 0);

        setMetrics({
          totales,
          enProceso,
          completadas,
          evidencias
        });
      } else if (user?.resumen_actividad) {
        setMetrics({
          totales: user.resumen_actividad.total_verificaciones || 0,
          enProceso: user.resumen_actividad.en_proceso || 0,
          completadas: user.resumen_actividad.completadas || 0,
          evidencias: user.resumen_actividad.evidencias_registradas || 0
        });
      }
    } catch (error) {
      console.error("Error consultando métricas en Perfil:", error);
      if (user?.resumen_actividad) {
        setMetrics({
          totales: user.resumen_actividad.total_verificaciones || 0,
          enProceso: user.resumen_actividad.en_proceso || 0,
          completadas: user.resumen_actividad.completadas || 0,
          evidencias: user.resumen_actividad.evidencias_registradas || 0
        });
      }
    }
  };

  const handleSaveNames = async () => {
    setSaving(true);
    try {
      await api.put('/auth/profile', { nombres, apellidos });
      alert('Nombres y apellidos actualizados correctamente.');
      setEditingNames(false);
    } catch (error) {
      setEditingNames(false);
    } finally {
      setSaving(false);
    }
  };

  // CAMBIO DE CONTRASEÑA CON CIERRE DE SESIÓN Y REDIRECCIÓN AL LOGIN
  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    if (newPassword.length < 6) {
      alert('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setChangingPass(true);

    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });

      alert('¡Contraseña actualizada con éxito! Por seguridad, se ha cerrado tu sesión.');
      
      setShowPasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      // Limpiar datos de autenticación
      if (logout) {
        logout();
      } else {
        localStorage.removeItem('aulacheck_token');
        localStorage.removeItem('token');
      }

      // Redirigir a la vista de inicio de sesión
      navigate('/login');

    } catch (error) {
      const msgError = error.response?.data?.error || 'Error al cambiar la contraseña. Verifica tu clave actual.';
      alert(msgError);
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto space-y-6 text-slate-800 font-sans">
        
        {/* ENCABEZADO SUPERIOR */}
        <div className="space-y-1 border-b border-slate-200/80 pb-4">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Mi perfil</h1>
          <p className="text-xs font-medium text-slate-500">
            Consulta y administra tu información personal y de seguridad.
          </p>
        </div>

        {/* SECCIÓN 1: INFORMACIÓN DE LA CUENTA */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <User className="text-emerald-700" size={18} />
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Información de la cuenta
              </h2>
            </div>

            {!editingNames ? (
              <button 
                onClick={() => setEditingNames(true)}
                className="px-3 py-1.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Pencil size={13} />
                <span>Editar nombres y apellidos</span>
              </button>
            ) : (
              <button 
                onClick={handleSaveNames}
                disabled={saving}
                className="px-3 py-1.5 bg-[#0e7a4d] hover:bg-[#0b633e] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            {/* NOMBRES */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 text-[11px]">Nombres</label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={nombres}
                  disabled={!editingNames}
                  onChange={(e) => setNombres(e.target.value)}
                  className={`w-full p-2.5 pr-9 rounded-xl border text-xs font-medium ${
                    editingNames 
                      ? 'bg-white border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 text-slate-800' 
                      : 'bg-slate-50/60 border-slate-200 text-slate-700'
                  }`}
                />
                <Pencil size={14} className="absolute right-3 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* APELLIDOS */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 text-[11px]">Apellidos</label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={apellidos}
                  disabled={!editingNames}
                  onChange={(e) => setApellidos(e.target.value)}
                  className={`w-full p-2.5 pr-9 rounded-xl border text-xs font-medium ${
                    editingNames 
                      ? 'bg-white border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 text-slate-800' 
                      : 'bg-slate-50/60 border-slate-200 text-slate-700'
                  }`}
                />
                <Pencil size={14} className="absolute right-3 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* CORREO INSTITUCIONAL */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 text-[11px]">Correo institucional</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 text-slate-400" size={16} />
                <input
                  type="email"
                  value={user?.correo || 'estudiante@ug.edu.ec'}
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-600 cursor-not-allowed font-medium text-xs"
                />
              </div>
              <p className="text-[10px] text-slate-400 font-medium pt-0.5">
                Este es el correo con el que accedes a AulaCheck EC.
              </p>
            </div>

            {/* ROL EN EL SISTEMA */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 text-[11px]">Rol</label>
              <div className="relative flex items-center">
                <GraduationCap className="absolute left-3 text-slate-400" size={16} />
                <input
                  type="text"
                  value={user?.rol || 'Estudiante'}
                  disabled
                  className="w-full pl-9 pr-9 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-500 font-medium cursor-not-allowed text-xs"
                />
                <Lock className="absolute right-3 text-slate-400" size={14} />
              </div>
            </div>

            {/* FECHA DE REGISTRO */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 text-[11px]">Fecha de registro</label>
              <div className="relative flex items-center">
                <Calendar className="absolute left-3 text-slate-400" size={16} />
                <input
                  type="text"
                  value={user?.fechaRegistro || 'Sin registro'}
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-600 font-medium cursor-not-allowed text-xs"
                />
              </div>
            </div>

            {/* ÚLTIMO ACCESO */}
            <div className="space-y-1">
              <label className="block font-bold text-slate-700 text-[11px]">Último acceso</label>
              <div className="relative flex items-center">
                <Calendar className="absolute left-3 text-slate-400" size={16} />
                <input
                  type="text"
                  value={`${user?.ultimoAccesoFecha || user?.fechaRegistro || 'Sin acceso'} ${user?.ultimoAccesoHora || ''}`}
                  disabled
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-600 font-medium cursor-not-allowed text-xs"
                />
              </div>
            </div>

          </div>
        </div>

        {/* SECCIÓN 2: SEGURIDAD Y RESUMEN DE ACTIVIDAD DINÁMICO */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* BLOQUE SEGURIDAD */}
          <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Lock className="text-emerald-700" size={18} />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Seguridad</h3>
            </div>

            <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
              Mantén tu cuenta segura actualizando tu contraseña periódicamente.
            </p>

            <button 
              onClick={() => setShowPasswordModal(true)}
              className="w-full py-2.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              <Lock size={15} /> 
              <span>Cambiar contraseña</span>
            </button>
          </div>

          {/* BLOQUE RESUMEN DE ACTIVIDAD CON DATOS REALES DEL USUARIO */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <BarChart2 className="text-emerald-700" size={18} />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Resumen de actividad</h3>
            </div>

            {/* TARJETAS CON MÉTRICAS REALES */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              
              {/* VERIFICACIONES TOTALES */}
              <div className="p-3.5 bg-[#f0f9f4] border border-emerald-100 rounded-2xl flex flex-col items-center justify-center space-y-1">
                <div className="p-2 bg-emerald-100/60 text-emerald-700 rounded-xl mb-1">
                  <FileText size={18} />
                </div>
                <span className="text-2xl font-black text-slate-900 leading-none">
                  {metrics.totales}
                </span>
                <span className="text-[10px] font-bold text-slate-600 leading-tight">
                  Verificaciones totales
                </span>
              </div>

              {/* EN PROCESO */}
              <div className="p-3.5 bg-[#f0f4fe] border border-blue-100 rounded-2xl flex flex-col items-center justify-center space-y-1">
                <div className="p-2 bg-blue-100/60 text-blue-700 rounded-xl mb-1">
                  <Clock size={18} />
                </div>
                <span className="text-2xl font-black text-slate-900 leading-none">
                  {metrics.enProceso}
                </span>
                <span className="text-[10px] font-bold text-slate-600 leading-tight">
                  En proceso
                </span>
              </div>

              {/* COMPLETADAS */}
              <div className="p-3.5 bg-[#f0f9f4] border border-emerald-100 rounded-2xl flex flex-col items-center justify-center space-y-1">
                <div className="p-2 bg-emerald-100/60 text-emerald-700 rounded-xl mb-1">
                  <CheckCircle2 size={18} />
                </div>
                <span className="text-2xl font-black text-slate-900 leading-none">
                  {metrics.completadas}
                </span>
                <span className="text-[10px] font-bold text-slate-600 leading-tight">
                  Completadas
                </span>
              </div>

              {/* EVIDENCIAS REGISTRADAS */}
              <div className="p-3.5 bg-[#f8f5fe] border border-purple-100 rounded-2xl flex flex-col items-center justify-center space-y-1">
                <div className="p-2 bg-purple-100/60 text-purple-700 rounded-xl mb-1">
                  <Folder size={18} />
                </div>
                <span className="text-2xl font-black text-slate-900 leading-none">
                  {metrics.evidencias}
                </span>
                <span className="text-[10px] font-bold text-slate-600 leading-tight">
                  Evidencias registradas
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* BANNER EDUCATIVO INFERIOR */}
        <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3 text-blue-900 shadow-2xs">
          <div className="p-1 bg-blue-100/80 text-blue-700 rounded-lg flex-shrink-0">
            <Info size={16} />
          </div>
          <p className="text-[11px] font-medium leading-relaxed">
            <strong className="font-bold">Recuerda:</strong> Nunca compartas tu contraseña ni tu correo institucional. AulaCheck EC no te solicitará tus credenciales por ningún medio.
          </p>
        </div>

        {/* MODAL DE CAMBIO DE CONTRASEÑA CON VISUALIZADOR DE OJITO */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 rounded-2xl max-w-md w-full border border-slate-200 shadow-xl space-y-4 animate-in fade-in">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">Cambiar contraseña</h3>
              
              <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
                
                {/* CONTRASEÑA ACTUAL */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-[11px]">Contraseña actual</label>
                  <div className="relative flex items-center">
                    <input
                      type={showCurrent ? "text" : "password"}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full p-2.5 pr-10 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* NUEVA CONTRASEÑA */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-[11px]">Nueva contraseña</label>
                  <div className="relative flex items-center">
                    <input
                      type={showNew ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full p-2.5 pr-10 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* CONFIRMAR NUEVA CONTRASEÑA */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-[11px]">Confirmar nueva contraseña</label>
                  <div className="relative flex items-center">
                    <input
                      type={showConfirm ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full p-2.5 pr-10 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordModal(false);
                      setShowCurrent(false);
                      setShowNew(false);
                      setShowConfirm(false);
                    }}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={changingPass}
                    className="px-4 py-2 bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold rounded-xl shadow-2xs cursor-pointer disabled:opacity-50"
                  >
                    {changingPass ? 'Actualizando...' : 'Actualizar'}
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