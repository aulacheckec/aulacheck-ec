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
  Play, 
  PlusCircle, 
  MoreVertical,
  AlertCircle,
  GraduationCap,
  Calendar,
  ChevronLeft,
  ChevronRight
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
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Evaluar si la cuenta actual es de un Docente o Administrador
  const isDocenteOrAdmin = user?.rol === 'Docente' || user?.rol === 'Administrador';

  // Cargar verificaciones desde el Backend
  useEffect(() => {
    const fetchVerificaciones = async () => {
      setLoading(true);
      try {
        const response = await api.get('/verifications');
        let lista = [];
        if (response.data && Array.isArray(response.data.verificaciones)) {
          lista = response.data.verificaciones;
        } else if (Array.isArray(response.data)) {
          lista = response.data;
        }
        setVerificaciones(lista);
      } catch (error) {
        console.error("Error al cargar verificaciones:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchVerificaciones();
  }, []);

  // Función Helper para interpretar fechas formateadas (DD/MM/YYYY HH:mm)
  const parseFecha = (fechaStr) => {
    if (!fechaStr) return new Date(0);
    const parts = fechaStr.split(' ');
    const dateParts = parts[0].split('/');
    if (dateParts.length === 3) {
      return new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);
    }
    return new Date(fechaStr);
  };

  // Lógica de Filtros en tiempo real
  const filteredVerificaciones = useMemo(() => {
    return verificaciones.filter((item) => {
      const matchSearch = 
        (item.codigo_caso || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.afirmacion_principal || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchEstado = estadoFilter === 'Todos' || item.estado === estadoFilter;
      const matchVeredicto = veredictoFilter === 'Todos' || (item.veredicto_humano || 'Pendiente') === veredictoFilter;

      // Filtro de rango de fechas
      let matchFecha = true;
      if (fechaDesde || fechaHasta) {
        const itemDate = parseFecha(item.fecha_creacion);
        if (fechaDesde) {
          const desde = new Date(fechaDesde);
          desde.setHours(0, 0, 0, 0);
          matchFecha = matchFecha && itemDate >= desde;
        }
        if (fechaHasta) {
          const hasta = new Date(fechaHasta);
          hasta.setHours(23, 59, 59, 999);
          matchFecha = matchFecha && itemDate <= hasta;
        }
      }

      return matchSearch && matchEstado && matchVeredicto && matchFecha;
    });
  }, [verificaciones, searchTerm, estadoFilter, veredictoFilter, fechaDesde, fechaHasta]);

  // Paginación dinámica
  const totalPages = Math.ceil(filteredVerificaciones.length / itemsPerPage) || 1;
  const paginatedVerificaciones = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredVerificaciones.slice(start, start + itemsPerPage);
  }, [filteredVerificaciones, currentPage]);

  // Métricas calculadas dinámicamente
  const stats = useMemo(() => {
    const total = verificaciones.length;
    const enProceso = verificaciones.filter(v => (v.estado || '').toLowerCase().includes('proceso')).length;
    const completadas = verificaciones.filter(v => (v.estado || '').toLowerCase().includes('completad')).length;
    const veredictos = verificaciones.filter(v => v.veredicto_humano && v.veredicto_humano !== 'Pendiente').length;

    return { total, enProceso, completadas, veredictos };
  }, [verificaciones]);

  // Resetear todos los filtros
  const handleLimpiarFiltros = () => {
    setSearchTerm('');
    setEstadoFilter('Todos');
    setVeredictoFilter('Todos');
    setFechaDesde('');
    setFechaHasta('');
    setCurrentPage(1);
  };

  // Helper para nombre del paso actual
  const getPasoNombre = (paso) => {
    switch (paso) {
      case 1: return 'Afirmación';
      case 2: return 'Clasificación';
      case 3: return 'Evidencias';
      case 4: return 'Contraste NLI';
      case 5: return 'Veredicto';
      case 6: return 'Completado';
      default: return 'En proceso';
    }
  };

  // Helper para insignias de Veredicto (Estilos exactos del Mockup)
  const getVeredictoBadge = (veredicto) => {
    const v = (veredicto || '').toLowerCase();
    if (v === 'cierto' || v === 'verdadero') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-xl text-[11px]">
          <CheckCircle2 size={12} /> Cierto
        </span>
      );
    }
    if (v === 'falso') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-800 font-bold rounded-xl text-[11px]">
          <span className="w-3.5 h-3.5 bg-rose-600 text-white rounded-full inline-flex items-center justify-center text-[9px] font-black">✕</span> Falso
        </span>
      );
    }
    if (v === 'engañoso') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 font-bold rounded-xl text-[11px]">
          <span className="w-3.5 h-3.5 bg-blue-600 text-white rounded-full inline-flex items-center justify-center text-[9px] font-black">!</span> Engañoso
        </span>
      );
    }
    return <span className="text-slate-400 font-semibold text-xs">—</span>;
  };

  return (
    <MainLayout>
      <div className="space-y-6 font-sans text-slate-800">
        
        {/* Encabezado Principal */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {isDocenteOrAdmin ? 'Verificaciones de Estudiantes' : 'Mis verificaciones'}
            </h1>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              {isDocenteOrAdmin 
                ? 'Revise, evalúe y retroalimente los casos completados por los estudiantes.' 
                : 'Consulte, continúe y revise las verificaciones que ha realizado.'}
            </p>
          </div>
          <Link
            to="/nueva-verificacio"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#055be3] hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs text-xs transition-all w-max cursor-pointer active:scale-98"
          >
            <PlusCircle size={16} /> Nueva verificación
          </Link>
        </div>

        {/* Tarjetas del Dashboard Interactivo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* TOTAL */}
          <div className="bg-[#f4f8ff] p-5 rounded-2xl border border-blue-100/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-blue-600 text-white rounded-full flex-shrink-0">
              <FileText size={22} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-600">Total de verificaciones</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{stats.total}</p>
            </div>
          </div>

          {/* EN PROCESO */}
          <div className="bg-[#fffdf0] p-5 rounded-2xl border border-amber-100/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-amber-500 text-white rounded-full flex-shrink-0">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-600">En proceso</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{stats.enProceso}</p>
            </div>
          </div>

          {/* COMPLETADAS */}
          <div className="bg-[#f0faf5] p-5 rounded-2xl border border-emerald-100/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-emerald-600 text-white rounded-full flex-shrink-0">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-600">Completadas</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{stats.completadas}</p>
            </div>
          </div>

          {/* VEREDICTOS EMITIDOS */}
          <div className="bg-[#fbf5ff] p-5 rounded-2xl border border-purple-100/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-purple-600 text-white rounded-full flex-shrink-0">
              <Star size={22} />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-600">Veredictos emitidos</p>
              <p className="text-2xl font-black text-slate-900 leading-tight">{stats.veredictos}</p>
            </div>
          </div>

        </div>

        {/* Panel de Filtros y Búsqueda */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            
            {/* Buscar */}
            <div className="lg:col-span-4 space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Afirmación o código del caso..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            {/* Filtro Estado */}
            <div className="lg:col-span-2 space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Estado</label>
              <select
                value={estadoFilter}
                onChange={(e) => { setEstadoFilter(e.target.value); setCurrentPage(1); }}
                className="w-full py-2 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="Todos">Todos</option>
                <option value="En proceso">En proceso</option>
                <option value="Completada">Completada</option>
              </select>
            </div>

            {/* Filtro Veredicto */}
            <div className="lg:col-span-2 space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Veredicto final</label>
              <select
                value={veredictoFilter}
                onChange={(e) => { setVeredictoFilter(e.target.value); setCurrentPage(1); }}
                className="w-full py-2 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="Todos">Todos</option>
                <option value="Cierto">Cierto</option>
                <option value="Falso">Falso</option>
                <option value="Engañoso">Engañoso</option>
                <option value="Pendiente">Pendiente</option>
              </select>
            </div>

            {/* Fecha Desde */}
            <div className="lg:col-span-2 space-y-1">
              <label className="block text-[11px] font-bold text-slate-700">Fecha desde</label>
              <div className="relative">
                <input
                  type="date"
                  value={fechaDesde}
                  onChange={(e) => { setFechaDesde(e.target.value); setCurrentPage(1); }}
                  className="w-full py-2 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            {/* Fecha Hasta y Limpiar */}
            <div className="lg:col-span-2 flex items-center gap-2">
              <div className="w-full space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">Fecha hasta</label>
                <input
                  type="date"
                  value={fechaHasta}
                  onChange={(e) => { setFechaHasta(e.target.value); setCurrentPage(1); }}
                  className="w-full py-2 px-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <button
                onClick={handleLimpiarFiltros}
                title="Limpiar filtros"
                className="mt-5 p-2.5 border border-slate-200 text-blue-600 rounded-xl hover:bg-blue-50 flex items-center justify-center text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
              >
                <RotateCcw size={15} />
              </button>
            </div>

          </div>
        </div>

        {/* Tabla de Resultados */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-slate-500 font-medium">Cargando registros desde MongoDB Atlas...</p>
            </div>
          ) : filteredVerificaciones.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No se encontraron verificaciones</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {searchTerm || estadoFilter !== 'Todos' || veredictoFilter !== 'Todos' || fechaDesde || fechaHasta
                  ? 'No hay registros que coincidan con los filtros aplicados. Intenta limpiarlos.'
                  : 'Aún no has creado ninguna verificación. ¡Inicia una nueva para comenzar!'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200/80">
                    <tr>
                      <th className="p-4 text-center">Caso</th>
                      <th className="p-4">Afirmación</th>
                      {isDocenteOrAdmin && <th className="p-4">Estudiante</th>}
                      <th className="p-4 text-center">Fecha</th>
                      <th className="p-4 text-center">Progreso</th>
                      <th className="p-4 text-center">Estado</th>
                      <th className="p-4 text-center">Veredicto final</th>
                      <th className="p-4 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedVerificaciones.map((item) => {
                      const pasoActual = item.paso_actual || (item.estado === 'Completada' ? 6 : 1);
                      const isCompletado = item.estado === 'Completada' || pasoActual === 6;

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/60 transition-all">
                          
                          {/* CASO */}
                          <td className="p-4 font-extrabold text-blue-600 whitespace-nowrap text-center">
                            {item.codigo_caso}
                          </td>

                          {/* AFIRMACIÓN */}
                          <td className="p-4 max-w-md font-medium text-slate-800">
                            "{item.afirmacion_principal || 'Sin afirmación registrada'}"
                          </td>

                          {/* ESTUDIANTE (DOCENTE O ADMIN) */}
                          {isDocenteOrAdmin && (
                            <td className="p-4 text-slate-600 font-medium whitespace-nowrap">
                              {item.usuario_correo || 'Estudiante'}
                            </td>
                          )}

                          {/* FECHA */}
                          <td className="p-4 text-slate-500 whitespace-nowrap text-center font-medium">
                            {item.fecha_creacion}
                          </td>

                          {/* PROGRESO */}
                          <td className="p-4 whitespace-nowrap text-center min-w-[130px]">
                            <div className="flex flex-col items-center gap-1">
                              <span className="font-bold text-slate-900 text-[11px]">
                                {pasoActual} / 6
                              </span>
                              <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isCompletado ? 'bg-emerald-500' : 'bg-blue-600'
                                  }`} 
                                  style={{ width: `${(pasoActual / 6) * 100}%` }}
                                ></div>
                              </div>
                              <span className="text-[10px] text-slate-400 font-medium capitalize">
                                {getPasoNombre(pasoActual)}
                              </span>
                            </div>
                          </td>

                          {/* ESTADO */}
                          <td className="p-4 whitespace-nowrap text-center">
                            {isCompletado ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-xl text-[11px] border border-emerald-200/60">
                                <CheckCircle2 size={13} /> Completado
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-50 text-amber-700 font-bold rounded-xl text-[11px] border border-amber-200/60">
                                <Clock size={13} /> En proceso
                              </span>
                            )}
                          </td>

                          {/* VEREDICTO FINAL */}
                          <td className="p-4 whitespace-nowrap text-center">
                            {getVeredictoBadge(item.veredicto_humano)}
                          </td>

                          {/* ACCIONES */}
                          <td className="p-4 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center gap-2">
                              
                              {isDocenteOrAdmin ? (
                                <Link
                                  to={`/docente/verificaciones/${item.id}`}
                                  className="text-purple-600 hover:text-purple-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                                >
                                  <GraduationCap size={15} /> Revisar caso
                                </Link>
                              ) : isCompletado ? (
                                /* BOTONES UNO ARRIBA DEL OTRO */
                                <div className="flex flex-col items-start gap-1">
                                  <Link
                                    to={`/nueva-verificacion?id=${item.id}`}
                                    className="text-blue-600 hover:text-blue-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye size={14} /> Ver resultado
                                  </Link>
                                  <Link
                                    to={`/nueva-verificacion?id=${item.id}`}
                                    className="text-blue-600 hover:text-blue-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <FileText size={14} /> Ver detalle completo
                                  </Link>
                                </div>
                              ) : (
                                <Link
                                  to={`/nueva-verificacion?id=${item.id}`}
                                  className="text-blue-600 hover:text-blue-800 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                                >
                                  <Play size={14} className="fill-current" /> Continuar verificación
                                </Link>
                              )}

                              <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer ml-1">
                                <MoreVertical size={16} />
                              </button>

                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pie de Tabla y Paginación UI */}
              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                <div>
                  Mostrando {((currentPage - 1) * itemsPerPage) + 1} a {Math.min(currentPage * itemsPerPage, filteredVerificaciones.length)} de {filteredVerificaciones.length} verificaciones
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                        currentPage === i + 1 
                          ? 'bg-blue-600 text-white' 
                          : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </MainLayout>
  );
}