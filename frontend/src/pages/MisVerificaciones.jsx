import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { 
  FileText, 
  Clock, 
  CheckCircle2, 
  Star, 
  Search, 
  RotateCcw, 
  Eye, 
  ArrowRight, 
  PlusCircle, 
  MoreVertical,
  AlertCircle,
  GraduationCap
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function MisVerificaciones() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Estados de datos y carga
  const [verificaciones, setVerificaciones] = useState([]);
  const [loading, setLoading] = useState(true);

  // Estados de Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('Todos');
  const [veredictoFilter, setVeredictoFilter] = useState('Todos');

  // Evaluar si la cuenta actual es de un Docente o Administrador
  const isDocenteOrAdmin = user?.rol === 'Docente' || user?.rol === 'Administrador';

  // Cargar verificaciones desde el Backend
  useEffect(() => {
    const fetchVerificaciones = async () => {
      setLoading(true);
      try {
        const response = await api.get('/verifications');
        if (response.data && response.data.verificaciones) {
          setVerificaciones(response.data.verificaciones);
        }
      } catch (error) {
        console.error("Error al cargar verificaciones:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVerificaciones();
  }, []);

  // Lógica de Filtros en tiempo real
  const filteredVerificaciones = useMemo(() => {
    return verificaciones.filter((item) => {
      const matchSearch = 
        item.codigo_caso.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.afirmacion_principal.toLowerCase().includes(searchTerm.toLowerCase());

      const matchEstado = estadoFilter === 'Todos' || item.estado === estadoFilter;
      const matchVeredicto = veredictoFilter === 'Todos' || item.veredicto_humano === veredictoFilter;

      return matchSearch && matchEstado && matchVeredicto;
    });
  }, [verificaciones, searchTerm, estadoFilter, veredictoFilter]);

  // Métricas calculadas dinámicamente
  const stats = useMemo(() => {
    const total = verificaciones.length;
    const enProceso = verificaciones.filter(v => v.estado === 'En proceso').length;
    const completadas = verificaciones.filter(v => v.estado === 'Completada').length;
    const veredictos = verificaciones.filter(v => v.veredicto_humano && v.veredicto_humano !== 'Pendiente').length;

    return { total, enProceso, completadas, veredictos };
  }, [verificaciones]);

  // Función para resetear filtros
  const handleLimpiarFiltros = () => {
    setSearchTerm('');
    setEstadoFilter('Todos');
    setVeredictoFilter('Todos');
  };

  // Helper para insignias de veredicto
  const getVeredictoBadge = (veredicto) => {
    switch (veredicto) {
      case 'Cierto':
      case 'VERDADERO':
        return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-xs">✓ Cierto</span>;
      case 'Falso':
      case 'FALSO':
        return <span className="px-2.5 py-1 bg-rose-100 text-rose-800 font-bold rounded-full text-xs">✕ Falso</span>;
      case 'Engañoso':
        return <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-bold rounded-full text-xs">⚠️ Engañoso</span>;
      default:
        return <span className="text-slate-400 font-medium text-xs">—</span>;
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Encabezado Principal */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isDocenteOrAdmin ? 'Verificaciones de Estudiantes' : 'Mis verificaciones'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isDocenteOrAdmin 
                ? 'Revise, evalúe y retroalimente los casos completados por los estudiantes.' 
                : 'Consulte, continúe y revise las verificaciones que ha realizado.'}
            </p>
          </div>
          <Link
            to="/nueva-verificacio"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md text-xs transition-all w-max cursor-pointer"
          >
            <PlusCircle size={16} /> Nueva verificación
          </Link>
        </div>

        {/* Tarjetas de Métricas Calculadas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total de verificaciones</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><FileText size={24} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">En proceso</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.enProceso}</p>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Clock size={24} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Completadas</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.completadas}</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><CheckCircle2 size={24} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Veredictos emitidos</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{stats.veredictos}</p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl"><Star size={24} /></div>
          </div>
        </div>

        {/* Panel de Filtros y Búsqueda */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Buscar */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Afirmación o código del caso..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Filtro Estado */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado</label>
              <select
                value={estadoFilter}
                onChange={(e) => setEstadoFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="Todos">Todos</option>
                <option value="En proceso">En proceso</option>
                <option value="Completada">Completada</option>
              </select>
            </div>

            {/* Filtro Veredicto */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Veredicto final</label>
              <select
                value={veredictoFilter}
                onChange={(e) => setVeredictoFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                <option value="Todos">Todos</option>
                <option value="Cierto">Cierto</option>
                <option value="Falso">Falso</option>
                <option value="Engañoso">Engañoso</option>
                <option value="Pendiente">Pendiente</option>
              </select>
            </div>

            {/* Limpiar Filtros */}
            <div className="flex items-end">
              <button
                onClick={handleLimpiarFiltros}
                className="w-full py-2 px-4 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Limpiar filtros</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tabla de Resultados */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {loading ? (
            /* Skeleton Loader de Carga */
            <div className="p-8 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-medium">Cargando verificaciones desde MongoDB...</p>
            </div>
          ) : filteredVerificaciones.length === 0 ? (
            /* Estado Vacío */
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No se encontraron verificaciones</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || estadoFilter !== 'Todos' || veredictoFilter !== 'Todos'
                  ? 'No hay registros que coincidan con los filtros aplicados. Intenta limpiarlos.'
                  : 'Aún no has creado ninguna verificación. ¡Inicia una nueva para comenzar!'}
              </p>
              {verificaciones.length === 0 && (
                <Link
                  to="/nueva-verificacio"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-xl text-xs shadow-sm hover:bg-emerald-700 transition-all mt-2"
                >
                  <PlusCircle size={14} /> Crear mi primera verificación
                </Link>
              )}
            </div>
          ) : (
            /* Tabla con Datos */
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-4">Caso</th>
                    <th className="p-4">Afirmación</th>
                    {isDocenteOrAdmin && <th className="p-4">Estudiante</th>}
                    <th className="p-4">Fecha</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4">Veredicto final</th>
                    <th className="p-4 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVerificaciones.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-all">
                      <td className="p-4 font-bold text-blue-700 whitespace-nowrap">
                        {item.codigo_caso}
                      </td>
                      <td className="p-4 max-w-xs font-semibold text-slate-800 line-clamp-2">
                        "{item.afirmacion_principal || 'Sin afirmación registrada'}"
                      </td>
                      {isDocenteOrAdmin && (
                        <td className="p-4 text-slate-600 font-medium whitespace-nowrap">
                          {item.usuario_correo || 'Estudiante'}
                        </td>
                      )}
                      <td className="p-4 text-slate-500 whitespace-nowrap">
                        {item.fecha_creacion}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {item.estado === 'Completada' ? (
                          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-semibold rounded-full text-[11px] flex items-center gap-1 w-max">
                            <CheckCircle2 size={12} /> Completada
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-50 text-amber-700 font-semibold rounded-full text-[11px] flex items-center gap-1 w-max">
                            <Clock size={12} /> En proceso
                          </span>
                        )}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {getVeredictoBadge(item.veredicto_humano)}
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          {/* SI ES DOCENTE O ADMIN: Redirige a la vista de revisión docente */}
                          {isDocenteOrAdmin ? (
                            <Link
                              to={`/docente/verificaciones/${item.id}`}
                              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl text-[11px] flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                            >
                              <GraduationCap size={14} /> Revisar caso
                            </Link>
                          ) : (
                            /* SI ES ESTUDIANTE */
                            item.estado === 'Completada' ? (
                              <Link
                                to={`/nueva-verificacio?id=${item.id}`}
                                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                              >
                                <Eye size={12} /> Resultado
                              </Link>
                            ) : (
                              <Link
                                to={`/nueva-verificacio?id=${item.id}`}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-[11px] flex items-center gap-1 transition-all cursor-pointer shadow-xs"
                              >
                                Continuar <ArrowRight size={12} />
                              </Link>
                            )
                          )}
                          <button className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer">
                            <MoreVertical size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}