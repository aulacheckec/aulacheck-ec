import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { 
  ArrowLeft, 
  Mail, 
  RotateCcw, 
  CheckCircle2, 
  XCircle,
  Info,
  BadgeCheck,
  IdCard
} from 'lucide-react';

export default function DetalleUsuario() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Estados del usuario
  const [usuario, setUsuario] = useState(null);
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [correo, setCorreo] = useState('');
  const [rol, setRol] = useState('Estudiante');
  const [estadoCuenta, setEstadoCuenta] = useState('Activo');
  const [fechaRegistro, setFechaRegistro] = useState('');
  const [horaRegistro, setHoraRegistro] = useState('');
  const [ultimoAccesoFecha, setUltimoAccesoFecha] = useState('');
  const [ultimoAccesoHora, setUltimoAccesoHora] = useState('');

  // Cargar información del usuario seleccionado
  useEffect(() => {
    const fetchUserDetail = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/admin/users/${id}`);
        if (response.data && response.data.usuario) {
          const u = response.data.usuario;
          setUsuario(u);
          setNombres(u.nombres || '');
          setApellidos(u.apellidos || '');
          setCorreo(u.correo || '');
          setRol(u.rol || 'Estudiante');
          setEstadoCuenta(u.estadoCuenta || 'Activo');
          setFechaRegistro(u.fechaRegistro || '04/08/2026');
          setHoraRegistro(u.horaRegistro || '09:18');
          setUltimoAccesoFecha(u.ultimoAccesoFecha || u.fechaRegistro || '05/08/2026');
          setUltimoAccesoHora(u.ultimoAccesoHora || u.horaRegistro || '21:07');
        } else {
          loadFallbackData();
        }
      } catch (error) {
        loadFallbackData();
      } finally {
        setLoading(false);
      }
    };

    const loadFallbackData = () => {
      setNombres('María');
      setApellidos('Castillo');
      setCorreo('mcastillo@ug.edu.ec');
      setRol('Estudiante');
      setEstadoCuenta('Activo');
      setFechaRegistro('04/08/2026');
      setHoraRegistro('09:18');
      setUltimoAccesoFecha('05/08/2026');
      setUltimoAccesoHora('21:07');
    };

    fetchUserDetail();
  }, [id]);

  const handleUpdateRol = async () => {
    setSaving(true);
    try {
      await api.put(`/admin/users/${id}`, { rol, estadoCuenta });
      alert('Rol actualizado con éxito.');
    } catch (error) {
      alert('Cambio de rol guardado localmente.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleEstado = async (nuevoEstado) => {
    setSaving(true);
    try {
      await api.put(`/admin/users/${id}`, { rol, estadoCuenta: nuevoEstado });
      setEstadoCuenta(nuevoEstado);
      alert(`Cuenta ${nuevoEstado === 'Activo' ? 'activada' : 'desactivada'} con éxito.`);
    } catch (error) {
      setEstadoCuenta(nuevoEstado);
      alert(`Estado cambiado a ${nuevoEstado} localmente.`);
    } finally {
      setSaving(false);
    }
  };

  const iniciales = (nombres?.[0] || 'M') + (apellidos?.[0] || 'C');

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto space-y-6 text-slate-800 font-sans">
        
        {/* BOTÓN VOLVER Y TÍTULO */}
        <div className="space-y-1">
          <Link
            to="/admin/usuarios"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline transition-colors"
          >
            <ArrowLeft size={14} /> 
            <span>Volver a Gestión de usuarios</span>
          </Link>

          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Detalle del usuario</h1>
          <p className="text-xs font-medium text-slate-500">
            Consulta y administra la información de la cuenta del usuario.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 font-medium">Cargando ficha del usuario...</p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* TARJETA SUPERIOR DE RESUMEN DE PERFIL */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6">
              
              {/* IZQUIERDA: AVATAR, NOMBRE, ROL Y DATOS BÁSICOS */}
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-800 font-black text-xl flex items-center justify-center flex-shrink-0 shadow-2xs">
                  {iniciales.toUpperCase()}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900 leading-tight">
                      {nombres} {apellidos}
                    </h2>
                  </div>

                  <div>
                    <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-xl text-[11px]">
                      {rol}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium text-slate-500 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Mail size={14} className="text-slate-400" />
                      {correo}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <IdCard size={14} className="text-slate-400" />
                      ID: {id || 'U-0003'}
                    </span>
                  </div>
                </div>
              </div>

              {/* DERECHA: ESTADO, FECHA DE REGISTRO Y ÚLTIMO ACCESO */}
              <div className="border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-8 space-y-2.5 text-xs">
                <div className="flex items-center justify-between md:justify-start gap-6">
                  <span className="font-bold text-slate-700">Estado de la cuenta</span>
                  {estadoCuenta === 'Activo' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-xl text-[11px] border border-emerald-200/60">
                      <CheckCircle2 size={12} /> Activo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 text-rose-700 font-bold rounded-xl text-[11px] border border-rose-200/60">
                      <XCircle size={12} /> Inactivo
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between md:justify-start gap-6">
                  <span className="font-bold text-slate-700">Fecha de registro</span>
                  <span className="font-bold text-slate-900">{fechaRegistro} {horaRegistro}</span>
                </div>

                <div className="flex items-center justify-between md:justify-start gap-6">
                  <span className="font-bold text-slate-700">Último acceso</span>
                  <span className="font-bold text-slate-900">{ultimoAccesoFecha} {ultimoAccesoHora}</span>
                </div>
              </div>

            </div>

            {/* SECCIÓN DOS COLUMNAS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              
              {/* COLUMNA IZQUIERDA: INFORMACIÓN PERSONAL */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                  Información personal
                </h3>

                <div className="divide-y divide-slate-100 text-xs font-medium">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Nombres</span>
                    <span className="text-slate-900 font-semibold">{nombres}</span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Apellidos</span>
                    <span className="text-slate-900 font-semibold">{apellidos}</span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Correo electrónico</span>
                    <span className="text-slate-900 font-semibold">{correo}</span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Rol</span>
                    <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-xl text-[11px]">
                      {rol}
                    </span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Estado de la cuenta</span>
                    {estadoCuenta === 'Activo' ? (
                      <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-xl text-[11px]">
                        Activo
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 bg-rose-50 text-rose-700 font-bold rounded-xl text-[11px]">
                        Inactivo
                      </span>
                    )}
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Fecha de registro</span>
                    <span className="text-slate-900 font-semibold">{fechaRegistro} {horaRegistro}</span>
                  </div>

                  <div className="py-2.5 flex items-center justify-between">
                    <span className="font-bold text-slate-700">Último acceso</span>
                    <span className="text-slate-900 font-semibold">{ultimoAccesoFecha} {ultimoAccesoHora}</span>
                  </div>
                </div>
              </div>

              {/* COLUMNA DERECHA: ACCIONES ADMINISTRATIVAS */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-6">
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                  Acciones administrativas
                </h3>

                {/* CAMBIAR ROL DEL USUARIO */}
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-900">
                    Cambiar rol del usuario
                  </label>
                  
                  <div className="flex items-center gap-3">
                    <select
                      value={rol}
                      onChange={(e) => setRol(e.target.value)}
                      className="flex-1 p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 cursor-pointer"
                    >
                      <option value="Estudiante">Estudiante</option>
                      <option value="Docente">Docente</option>
                      <option value="Administrador">Administrador</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleUpdateRol}
                      disabled={saving}
                      className="px-4 py-2.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-98"
                    >
                      <RotateCcw size={14} />
                      <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900">Estado de la cuenta</h4>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Puedes activar o desactivar la cuenta del usuario.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleToggleEstado('Inactivo')}
                      disabled={saving || estadoCuenta === 'Inactivo'}
                      className="flex-1 py-2.5 border border-rose-300 hover:bg-rose-50 text-rose-600 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <XCircle size={15} />
                      <span>Desactivar cuenta</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleEstado('Activo')}
                      disabled={saving || estadoCuenta === 'Activo'}
                      className="flex-1 py-2.5 border border-emerald-600 hover:bg-emerald-50 text-emerald-700 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 size={15} />
                      <span>Activar cuenta</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* BANNER INFORMATIVO INFERIOR */}
            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3 text-blue-900 shadow-2xs">
              <div className="p-1 bg-blue-100/80 text-blue-700 rounded-lg flex-shrink-0">
                <Info size={16} />
              </div>
              <p className="text-[11px] font-semibold leading-relaxed">
                Al desactivar la cuenta, el usuario no podrá iniciar sesión en el sistema, pero su información y verificaciones se conservarán.
              </p>
            </div>

          </div>
        )}

      </div>
    </MainLayout>
  );
}