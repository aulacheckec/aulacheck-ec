import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import api from '../api/axios';
import { 
  Users, 
  UserCheck, 
  ShieldCheck, 
  Search, 
  RotateCcw, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  PlusCircle,
  AlertCircle,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados de filtro
  const [searchTerm, setSearchTerm] = useState('');
  const [rolFilter, setRolFilter] = useState('Todos');
  const [estadoFilter, setEstadoFilter] = useState('Todos');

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
      console.log("Respuesta recibida del backend:", response.data);
      if (response.data && Array.isArray(response.data.usuarios)) {
        setUsuarios(response.data.usuarios);
      }
    } catch (error) {
      console.error("Error al cargar lista de usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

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
      const busqueda = searchTerm.toLowerCase();

      const matchSearch = nomCompleto.includes(busqueda) || correo.includes(busqueda);

      const rolUser = (u.rol || '').toLowerCase();
      const matchRol = rolFilter === 'Todos' || rolUser === rolFilter.toLowerCase();

      const estadoUser = (u.estadoCuenta || 'Activo').toLowerCase();
      const matchEstado = estadoFilter === 'Todos' || estadoUser === estadoFilter.toLowerCase();

      return matchSearch && matchRol && matchEstado;
    });
  }, [usuarios, searchTerm, rolFilter, estadoFilter]);

  const stats = useMemo(() => {
    const total = usuarios.length;
    const activos = usuarios.filter(u => (u.estadoCuenta || 'Activo').toLowerCase() === 'activo').length;
    const docentes = usuarios.filter(u => (u.rol || '').toLowerCase() === 'docente').length;
    const estudiantes = usuarios.filter(u => (u.rol || '').toLowerCase() === 'estudiante').length;
    return { total, activos, docentes, estudiantes };
  }, [usuarios]);

  const handleLimpiarFiltros = () => {
    setSearchTerm('');
    setRolFilter('Todos');
    setEstadoFilter('Todos');
  };

  const getRolBadge = (rol) => {
    const r = (rol || '').toLowerCase();
    if (r === 'administrador') {
      return <span className="px-2.5 py-1 bg-purple-100 text-purple-800 font-bold rounded-full text-xs">🛡️ Admin</span>;
    } else if (r === 'docente') {
      return <span className="px-2.5 py-1 bg-blue-100 text-blue-800 font-bold rounded-full text-xs">🎓 Docente</span>;
    } else {
      return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-semibold rounded-full text-xs">📖 Estudiante</span>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Gestión de usuarios</h1>
            <p className="text-sm text-slate-500 mt-1">Administre accesos, roles y cuentas del personal y estudiantes.</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md text-xs transition-all w-max cursor-pointer"
          >
            <PlusCircle size={16} /> Crear nuevo usuario
          </button>
        </div>

        {/* Métricas Calculadas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Usuarios registrados</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
            </div>
            <div className="p-3 bg-slate-100 text-slate-700 rounded-2xl"><Users size={22} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Cuentas activas</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.activos}</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><UserCheck size={22} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Docentes</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.docentes}</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><ShieldCheck size={22} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Estudiantes</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.estudiantes}</p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl"><Users size={22} /></div>
          </div>
        </div>

        {/* Panel de Filtros */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Buscar usuario</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Nombre, apellido o correo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rol</label>
              <select
                value={rolFilter}
                onChange={(e) => setRolFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white"
              >
                <option value="Todos">Todos</option>
                <option value="Estudiante">Estudiante</option>
                <option value="Docente">Docente</option>
                <option value="Administrador">Administrador</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select
                value={estadoFilter}
                onChange={(e) => setEstadoFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white"
              >
                <option value="Todos">Todos</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleLimpiarFiltros}
                className="w-full py-2 px-4 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
              >
                <RotateCcw size={14} /> Limpiar
              </button>
            </div>
          </div>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-medium">Consultando cuentas en MongoDB Atlas...</p>
            </div>
          ) : filteredUsuarios.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <AlertCircle size={32} className="mx-auto text-slate-400" />
              <p className="text-sm font-bold text-slate-800">No se encontraron usuarios</p>
              <p className="text-xs text-slate-500">No hay registros que coincidan con la búsqueda o la base de datos está vacía.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-4">Usuario</th>
                    <th className="p-4">Correo institucional</th>
                    <th className="p-4">Rol</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-center">Fecha registro</th>
                    <th className="p-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsuarios.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-all">
                      <td className="p-4 font-bold text-slate-900 capitalize">
                        {u.nombres || 'Sin nombre'} {u.apellidos || ''}
                      </td>
                      <td className="p-4 text-slate-600 font-medium">
                        {u.correo}
                      </td>
                      <td className="p-4">
                        {getRolBadge(u.rol)}
                      </td>
                      <td className="p-4">
                        {(u.estadoCuenta || 'Activo').toLowerCase() === 'activo' ? (
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded-full text-[11px] inline-flex items-center gap-1">
                            <CheckCircle2 size={12} /> Activo
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-rose-50 text-rose-700 font-semibold rounded-full text-[11px] inline-flex items-center gap-1">
                            <XCircle size={12} /> Inactivo
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center text-slate-500">
                        {u.fechaRegistro}
                      </td>
                      <td className="p-4 text-center">
                        <Link
                          to={`/admin/usuarios/${u.id}`}
                          className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <Edit3 size={12} /> Gestionar
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal de Creación */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Crear usuario como Administrador</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nombres *</label>
                  <input
                    type="text"
                    required
                    value={formData.nombres}
                    onChange={(e) => setFormData({...formData, nombres: e.target.value})}
                    placeholder="Ej. Mariuxi"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Apellidos *</label>
                  <input
                    type="text"
                    required
                    value={formData.apellidos}
                    onChange={(e) => setFormData({...formData, apellidos: e.target.value})}
                    placeholder="Ej. Toapanta"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Correo institucional *</label>
                  <input
                    type="email"
                    required
                    value={formData.correo}
                    onChange={(e) => setFormData({...formData, correo: e.target.value})}
                    placeholder="usuario@ug.edu.ec"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contraseña temporal *</label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Rol *</label>
                    <select
                      value={formData.rol}
                      onChange={(e) => setFormData({...formData, rol: e.target.value})}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white font-semibold"
                    >
                      <option value="Estudiante">Estudiante</option>
                      <option value="Docente">Docente</option>
                      <option value="Administrador">Administrador</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Estado *</label>
                    <select
                      value={formData.estadoCuenta}
                      onChange={(e) => setFormData({...formData, estadoCuenta: e.target.value})}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white font-semibold"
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
                    className="px-4 py-2 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-sm cursor-pointer"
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