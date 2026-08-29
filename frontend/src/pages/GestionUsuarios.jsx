import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import api from '../api/axios';
import { 
  Search, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  PlusCircle,
  AlertCircle,
  X,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Eye,
  Edit3
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados de filtro
  const [searchTerm, setSearchTerm] = useState('');
  const [rolFilter, setRolFilter] = useState('Todos');
  const [estadoFilter, setEstadoFilter] = useState('Todos');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Estado del Modal de Creación
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    correo: '',
    password: '',
    rol: 'Estudiante',
    estadoCuenta: 'Activo'
  });

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/users');
      if (response.data && Array.isArray(response.data.usuarios)) {
        setUsuarios(response.data.usuarios);
      } else {
        setUsuarios(getMockUsuarios());
      }
    } catch (error) {
      console.log("Cargando datos de respaldo para el mockup...");
      setUsuarios(getMockUsuarios());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  // DATOS MOCK DE RESPALDO (SOLO SI EL BACKEND NO RESPONDE)
  const getMockUsuarios = () => [
    {
      id: "U-0001",
      idMostrar: "ID: U-0001",
      nombres: "Ana",
      apellidos: "Pérez",
      correo: "aperez@ug.edu.ec",
      rol: "Estudiante",
      estadoCuenta: "Activo",
      fechaRegistro: "05/08/2026",
      horaRegistro: "10:32",
      ultimoAccesoFecha: "06/08/2026",
      ultimoAccesoHora: "09:15",
      avatarBg: "bg-emerald-100 text-emerald-800"
    },
    {
      id: "U-0002",
      idMostrar: "ID: U-0002",
      nombres: "Juan",
      apellidos: "López",
      correo: "jlopez@ug.edu.ec",
      rol: "Docente",
      estadoCuenta: "Activo",
      fechaRegistro: "04/08/2026",
      horaRegistro: "16:45",
      ultimoAccesoFecha: "06/08/2026",
      ultimoAccesoHora: "08:50",
      avatarBg: "bg-blue-100 text-blue-800"
    }
  ];

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      await api.post('/admin/users', formData);
      alert('¡Usuario registrado con éxito!');
      setShowCreateModal(false);
      setFormData({
        nombres: '',
        apellidos: '',
        correo: '',
        password: '',
        rol: 'Estudiante',
        estadoCuenta: 'Activo'
      });
      fetchUsuarios();
    } catch (error) {
      alert(error.response?.data?.error || 'Error al crear el usuario.');
    } finally {
      setCreating(false);
    }
  };

  // Filtrado flexible
  const filteredUsuarios = useMemo(() => {
    return usuarios.filter((u) => {
      const nomCompleto = `${u.nombres || ''} ${u.apellidos || ''}`.toLowerCase();
      const correo = (u.correo || '').toLowerCase();
      const idStr = (u.idMostrar || u.id || '').toLowerCase();
      const busqueda = searchTerm.toLowerCase();

      const matchSearch = nomCompleto.includes(busqueda) || correo.includes(busqueda) || idStr.includes(busqueda);

      const rolUser = (u.rol || '').toLowerCase();
      const matchRol = rolFilter === 'Todos' || rolUser === rolFilter.toLowerCase();

      const estadoUser = (u.estadoCuenta || 'Activo').toLowerCase();
      const matchEstado = estadoFilter === 'Todos' || estadoUser === estadoFilter.toLowerCase();

      return matchSearch && matchRol && matchEstado;
    });
  }, [usuarios, searchTerm, rolFilter, estadoFilter]);

  // Paginación
  const totalPages = Math.ceil(filteredUsuarios.length / itemsPerPage) || 1;
  const currentData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsuarios.slice(start, start + itemsPerPage);
  }, [filteredUsuarios, currentPage]);

  const handleLimpiarFiltros = () => {
    setSearchTerm('');
    setRolFilter('Todos');
    setEstadoFilter('Todos');
    setCurrentPage(1);
  };

  const getRolBadge = (rol) => {
    const r = (rol || '').toLowerCase();
    if (r === 'administrador') {
      return <span className="px-2.5 py-1 bg-purple-100 text-purple-700 font-bold rounded-xl text-[11px]">Administrador</span>;
    } else if (r === 'docente') {
      return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-bold rounded-xl text-[11px]">Docente</span>;
    } else {
      return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 font-bold rounded-xl text-[11px]">Estudiante</span>;
    }
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6 text-slate-800 font-sans">
        
        {/* ENCABEZADO SUPERIOR */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Gestión de usuarios</h1>
            <p className="text-xs font-medium text-slate-500">
              Consulta y administra las cuentas de estudiantes y docentes.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold rounded-xl shadow-xs text-xs transition-all w-max cursor-pointer active:scale-98"
          >
            <PlusCircle size={16} /> 
            <span>Crear nuevo usuario</span>
          </button>
        </div>

        {/* TARJETA DE FILTROS BÚSQUEDA Y PARÁMETROS */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            
            {/* BUSCAR USUARIO */}
            <div className="lg:col-span-4 space-y-1">
              <label className="text-[11px] font-bold text-slate-700">Buscar usuario</label>
              <div className="relative flex items-center">
                <Search className="absolute left-3 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar por nombre, correo o usuario..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 placeholder-slate-400"
                />
              </div>
            </div>

            {/* ROL */}
            <div className="lg:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-700">Rol</label>
              <select
                value={rolFilter}
                onChange={(e) => { setRolFilter(e.target.value); setCurrentPage(1); }}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Docente">Docente</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>

            {/* ESTADO */}
            <div className="lg:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-700">Estado</label>
              <select
                value={estadoFilter}
                onChange={(e) => { setEstadoFilter(e.target.value); setCurrentPage(1); }}
                className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 font-medium text-slate-800 cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>

            {/* FECHA DE REGISTRO */}
            <div className="lg:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-700">Fecha de registro</label>
              <div className="relative flex items-center">
                <Calendar className="absolute left-2.5 text-slate-400" size={15} />
                <select className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none font-medium text-slate-700 cursor-pointer">
                  <option>Rango de fechas</option>
                  <option>Últimos 7 días</option>
                  <option>Último mes</option>
                </select>
              </div>
            </div>

            {/* BOTÓN LIMPIAR FILTROS */}
            <div className="lg:col-span-2">
              <button
                onClick={handleLimpiarFiltros}
                className="w-full py-2 px-3 border border-emerald-600 text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 flex items-center justify-center gap-1.5 text-xs transition-all cursor-pointer"
              >
                <RotateCcw size={14} /> 
                <span>Limpiar filtros</span>
              </button>
            </div>

          </div>
        </div>

        {/* TABLA PRINCIPAL DE USUARIOS */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-medium">Consultando cuentas...</p>
            </div>
          ) : filteredUsuarios.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <AlertCircle size={32} className="mx-auto text-slate-400" />
              <p className="text-sm font-bold text-slate-800">No se encontraron usuarios</p>
              <p className="text-xs text-slate-500">No hay registros que coincidan con los criterios de búsqueda.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                
                {/* CABECERA */}
                <thead>
                  <tr className="bg-white border-b border-slate-200/80 text-slate-900 font-black text-xs">
                    <th className="p-4">Usuario</th>
                    <th className="p-4">Correo</th>
                    <th className="p-4">Rol</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4">
                      <div className="flex items-center gap-1 cursor-pointer select-none">
                        <span>Fecha de registro</span>
                        <ChevronDown size={14} />
                      </div>
                    </th>
                    <th className="p-4">Último acceso</th>
                    <th className="p-4 text-center">Acción</th>
                    <th className="p-4 w-8"></th>
                  </tr>
                </thead>

                {/* CUERPO DE LA TABLA */}
                <tbody className="divide-y divide-slate-100 font-medium">
                  {currentData.map((u) => {
                    const inicialesUser = (u.nombres?.[0] || 'U') + (u.apellidos?.[0] || '');
                    const colorAvatar = u.avatarBg || "bg-emerald-100 text-emerald-800";

                    return (
                      <tr key={u.id || u._id} className="hover:bg-slate-50/80 transition-colors">
                        
                        {/* AVATAR + NOMBRE Y CÓDIGO ID */}
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-full font-black text-xs flex items-center justify-center flex-shrink-0 ${colorAvatar}`}>
                              {inicialesUser.toUpperCase()}
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 text-xs block leading-tight">
                                {u.nombres || 'Sin nombre'} {u.apellidos || ''}
                              </span>
                              <span className="text-[10px] text-slate-400 block mt-0.5 font-medium">
                                {u.idMostrar || `ID: ${u.id || u._id}`}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* CORREO INSTITUCIONAL */}
                        <td className="p-4 text-slate-600 font-medium">
                          {u.correo}
                        </td>

                        {/* BADGE DE ROL */}
                        <td className="p-4">
                          {getRolBadge(u.rol)}
                        </td>

                        {/* ESTADO DE CUENTA */}
                        <td className="p-4">
                          {(u.estadoCuenta || 'Activo').toLowerCase() === 'activo' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-xl text-[11px] border border-emerald-200/60">
                              <CheckCircle2 size={13} /> Activo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-700 font-bold rounded-xl text-[11px] border border-rose-200/60">
                              <XCircle size={13} /> Inactivo
                            </span>
                          )}
                        </td>

                        {/* FECHA Y HORA REAL DE REGISTRO */}
                        <td className="p-4 space-y-0.5">
                          <span className="font-bold text-slate-800 block text-xs">
                            {u.fechaRegistro || 'Sin fecha'}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            {u.horaRegistro || ''}
                          </span>
                        </td>

                        {/* FECHA Y HORA REAL DE ÚLTIMO ACCESO */}
                        <td className="p-4 space-y-0.5">
                          <span className="font-bold text-slate-800 block text-xs">
                            {u.ultimoAccesoFecha || u.fechaRegistro || 'Sin acceso'}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            {u.ultimoAccesoHora || u.horaRegistro || ''}
                          </span>
                        </td>

                        {/* BOTÓN ACCIÓN: VER DETALLE */}
                        <td className="p-4 text-center">
                          <Link
                            to={`/admin/usuarios/${u.id || u._id}`}
                            className="inline-flex items-center justify-center px-3 py-1.5 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 font-bold rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap"
                          >
                            Ver detalle
                          </Link>
                        </td>

                        {/* MENÚ OPCIONES TRES PUNTOS */}
                        <td className="p-4 text-right">
                          <button className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer">
                            <MoreVertical size={16} />
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* PIE DE TABLA CON PAGINADOR ESTILIZADO VERDE */}
          <div className="p-3.5 bg-white border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 font-medium">
            <div>
              Mostrando <span className="font-bold text-slate-800">{filteredUsuarios.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> a <span className="font-bold text-slate-800">{Math.min(currentPage * itemsPerPage, filteredUsuarios.length)}</span> de <span className="font-bold text-slate-800">{filteredUsuarios.length}</span> usuarios
            </div>

            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-7 h-7 rounded-lg font-bold text-xs cursor-pointer ${
                    currentPage === i + 1
                      ? 'bg-[#0e7a4d] text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

        </div>

        {/* MODAL DE CREACIÓN */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-2xs flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 rounded-2xl max-w-md w-full border border-slate-200 shadow-xl space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Crear usuario como Administrador</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nombres *</label>
                  <input
                    type="text"
                    required
                    value={formData.nombres}
                    onChange={(e) => setFormData({...formData, nombres: e.target.value})}
                    placeholder="Ej. Mariuxi"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Apellidos *</label>
                  <input
                    type="text"
                    required
                    value={formData.apellidos}
                    onChange={(e) => setFormData({...formData, apellidos: e.target.value})}
                    placeholder="Ej. Toapanta"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Correo institucional *</label>
                  <input
                    type="email"
                    required
                    value={formData.correo}
                    onChange={(e) => setFormData({...formData, correo: e.target.value})}
                    placeholder="usuario@ug.edu.ec"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contraseña temporal *</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Rol *</label>
                    <select
                      value={formData.rol}
                      onChange={(e) => setFormData({...formData, rol: e.target.value})}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none font-bold text-slate-800"
                    >
                      <option value="Estudiante">Estudiante</option>
                      <option value="Docente">Docente</option>
                      <option value="Administrador">Administrador</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Estado *</label>
                    <select
                      value={formData.estadoCuenta}
                      onChange={(e) => setFormData({...formData, estadoCuenta: e.target.value})}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none font-bold text-slate-800"
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-[#0e7a4d] hover:bg-[#0b633e] text-white font-bold rounded-xl shadow-xs cursor-pointer"
                  >
                    {creating ? 'Creando...' : 'Crear usuario'}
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