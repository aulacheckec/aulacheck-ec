import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import api from '../api/axios';
import { 
  Database, 
  Bot, 
  User, 
  FileText, 
  Search, 
  Calendar, 
  Eye, 
  X, 
  ExternalLink, 
  ChevronLeft, 
  ChevronRight,
  ArrowUpDown,
  XCircle,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function RepositorioEvidencias() {
  const [evidencias, setEvidencias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvidencia, setSelectedEvidencia] = useState(null);

  // Estados para los Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [origenFilter, setOrigenFilter] = useState('Todas');
  const [fuenteFilter, setFuenteFilter] = useState('Todas');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Carga inicial desde Backend Flask / Datos de respaldo
  useEffect(() => {
    fetchEvidencias();
  }, []);

  const fetchEvidencias = async () => {
    setLoading(true);
    try {
      const response = await api.get('/evidencias');
      if (response.data && Array.isArray(response.data)) {
        setEvidencias(response.data);
      } else {
        setEvidencias(getMockEvidencias());
      }
    } catch (error) {
      console.log("Cargando datos de respaldo para el mockup...");
      setEvidencias(getMockEvidencias());
    } finally {
      setLoading(false);
    }
  };

  // DATOS MOCK DE RESPALDO (IGUALES AL MOCKUP DE LA IMAGEN)
  const getMockEvidencias = () => [
    {
      id: "EVD-00001",
      codigo: "EVD-00001",
      fragmento: "En 2024, el 18,3 % de los hogares declaró consumir agua embotellada de forma regular...",
      fuente: "INEC - Instituto Nacional de Estadística y Censos",
      fuenteCorta: "INEC",
      tipoFuente: "Organismo oficial",
      tituloDocumento: "Encuesta Nacional de Ingresos y Gastos de los Hogares 2023-2024",
      fechaPublicacion: "15/06/2025",
      urlFuente: "https://www.ecuadorencifras.gob.ec/institucional/home/",
      fecha: "27/05/2026 13:46",
      incorporacion: "Automática",
      casosUso: 2,
      contexto: "... El consumo de agua embotellada presenta variaciones por área geográfica y nivel socioeconómico. En 2024, el 18,3 % de los hogares declaró consumir agua embotellada de forma regular, principalmente en zonas urbanas ...",
      evaluacion: {
        confiabilidad: { valor: "Alta", obs: "Organismo oficial del Estado." },
        actualidad: { valor: "Vigente", obs: "Publicada en los últimos 12 meses." },
        pertinencia: { valor: "Alta", obs: "Responde directamente a la afirmación." },
        suficiencia: { valor: "Suficiente", obs: "El dato es específico y verificable." },
        contexto: { valor: "Adecuado", obs: "El fragmento incluye el contexto necesario." }
      },
      verificacionesUso: [
        {
          caso: "VER-2026-000145",
          afirmacion: "El 60 % de los hogares ecuatorianos compra agua embotellada de forma regular.",
          resultadoNLI: "Refuta",
          uso: "Fundamentó el veredicto"
        },
        {
          caso: "VER-2026-000132",
          afirmacion: "Más de la mitad de los hogares consume agua embotellada diariamente.",
          resultadoNLI: "Refuta",
          uso: "Evidencia analizada"
        }
      ],
      observacionesEstudiante: "El dato se obtiene de la ENIGH 2023-2024, que tiene cobertura nacional y metodología transparente."
    },
    {
      id: "EVD-00002",
      codigo: "EVD-00002",
      fragmento: "No existe ningún estudio científico que demuestre que la vacuna contra el VPH causa infertilidad...",
      fuente: "Ecuador Chequea",
      fuenteCorta: "Ecuador Chequea",
      tipoFuente: "Medio de verificación de datos",
      tituloDocumento: "Verificación sobre mitos y vacunas en la salud pública",
      fechaPublicacion: "10/01/2026",
      urlFuente: "https://ecuadorchequea.com/",
      fecha: "20/05/2026 09:12",
      incorporacion: "Automática",
      casosUso: 1,
      contexto: "... Organizaciones de salud globales han desmentido la relación entre la vacuna VPH y la infertilidad tras analizar más de 10.000 casos estudiados ...",
      evaluacion: {
        confiabilidad: { valor: "Alta", obs: "Medio verificado IFCN." },
        actualidad: { valor: "Vigente", obs: "Artículo reciente." },
        pertinencia: { valor: "Alta", obs: "Directamente relacionado." },
        suficiencia: { valor: "Suficiente", obs: "Información verificada." },
        contexto: { valor: "Adecuado", obs: "Texto completo contextualizado." }
      },
      verificacionesUso: [
        {
          caso: "VER-2026-000120",
          afirmacion: "La vacuna contra el VPH genera efectos secundarios graves de infertilidad.",
          resultadoNLI: "Refuta",
          uso: "Fundamentó el veredicto"
        }
      ],
      observacionesEstudiante: "Reporte verificado por Ecuador Chequea contrastando datos de la OMS."
    },
    {
      id: "EVD-00003",
      codigo: "EVD-00003",
      fragmento: "El consumo de azúcar en exceso puede aumentar el riesgo de diabetes tipo 2...",
      fuente: "Revista Española de Nutrición Humana y Dietética",
      fuenteCorta: "Revista Española de Nutrición Humana y Dietética",
      tipoFuente: "Artículo científico",
      tituloDocumento: "Estudio sobre carbohidratos refinados y respuesta metabólica",
      fechaPublicacion: "05/03/2025",
      urlFuente: "https://renhyd.org/index.php/renhyd/article/view/1020",
      fecha: "10/05/2026 16:05",
      incorporacion: "Manual",
      casosUso: 1,
      contexto: "... La ingesta prolongada de bebidas azucaradas incrementa la resistencia a la insulina y el desarrollo de síndrome metabólico ...",
      evaluacion: {
        confiabilidad: { valor: "Alta", obs: "Revista revisada por pares." },
        actualidad: { valor: "Vigente", obs: "Publicación de 2025." },
        pertinencia: { valor: "Alta", obs: "Directa." },
        suficiencia: { valor: "Suficiente", obs: "Metodología rigurosa." },
        contexto: { valor: "Adecuado", obs: "Población amplia." }
      },
      verificacionesUso: [
        {
          caso: "VER-2026-000110",
          afirmacion: "El consumo moderado de refrescos causa diabetes inmediata.",
          resultadoNLI: "No concluyente",
          uso: "Evidencia analizada"
        }
      ],
      observacionesEstudiante: "Paper académico de alta relevancia en nutrición médica."
    },
    {
      id: "EVD-00004",
      codigo: "EVD-00004",
      fragmento: "La temperatura media global en 2024 fue la más alta registrada desde 1880...",
      fuente: "Organización Meteorológica Mundial (OMM)",
      fuenteCorta: "Organización Meteorológica Mundial (OMM)",
      tipoFuente: "Organismo oficial",
      tituloDocumento: "Informe del Estado del Clima Mundial 2024",
      fechaPublicacion: "12/02/2025",
      urlFuente: "https://wmo.int/",
      fecha: "05/05/2026 11:21",
      incorporacion: "Automática",
      casosUso: 3,
      contexto: "... Los datos consolidados de la NASA y la OMM confirman que la anomalía térmica global superó 1,45 °C por encima de los niveles preindustriales ...",
      evaluacion: {
        confiabilidad: { valor: "Alta", obs: "Agencia oficial de las Naciones Unidas." },
        actualidad: { valor: "Vigente", obs: "Informe anual 2024." },
        pertinencia: { valor: "Alta", obs: "Climatología global." },
        suficiencia: { valor: "Suficiente", obs: "Consenso de múltiples agencias." },
        contexto: { valor: "Adecuado", obs: "Análisis histórico completo." }
      },
      verificacionesUso: [
        {
          caso: "VER-2026-000095",
          afirmacion: "El año 2024 registró las temperaturas más frías del siglo.",
          resultadoNLI: "Refuta",
          uso: "Fundamentó el veredicto"
        }
      ],
      observacionesEstudiante: "Consenso mundial sobre cambio climático sustentado por la OMM."
    },
    {
      id: "EVD-00005",
      codigo: "EVD-00005",
      fragmento: "El aceite de palma no contiene ácidos grasos trans de forma natural...",
      fuente: "FAO - Organización de las Naciones Unidas para la Alimentación y la Agricultura",
      fuenteCorta: "FAO",
      tipoFuente: "Organismo oficial",
      tituloDocumento: "Composición lipídica de los aceites vegetales comestibles",
      fechaPublicacion: "18/08/2024",
      urlFuente: "https://fao.org/nutrition/oils-composition",
      fecha: "02/05/2026 08:33",
      incorporacion: "Manual",
      casosUso: 1,
      contexto: "... Las grasas trans se forman principalmente durante el procesamiento industrial de hidrogenación parcial, no estando presentes en el fruto fresco ...",
      evaluacion: {
        confiabilidad: { valor: "Alta", obs: "Organismo internacional." },
        actualidad: { valor: "Vigente", obs: "Documento técnico." },
        pertinencia: { valor: "Alta", obs: "Composición química." },
        suficiencia: { valor: "Suficiente", obs: "Análisis técnico de alimentos." },
        contexto: { valor: "Adecuado", obs: "Diferencia natural vs hidrogenado." }
      },
      verificacionesUso: [
        {
          caso: "VER-2026-000080",
          afirmacion: "El aceite de palma es la fuente natural con mayor cantidad de grasas trans.",
          resultadoNLI: "Refuta",
          uso: "Fundamentó el veredicto"
        }
      ],
      observacionesEstudiante: "Ficha técnica de la FAO que desacredita la afirmación sin sustento científico."
    }
  ];

  // CÁLCULO DE MÉTRICAS DINÁMICAS Y REALES
  const totalEvidencias = evidencias.length;
  const totalAutomaticas = evidencias.filter(e => e.incorporacion === 'Automática').length;
  const totalManuales = evidencias.filter(e => e.incorporacion === 'Manual').length;
  
  // Fuentes distintas únicas
  const fuentesDistintasCount = useMemo(() => {
    const fuentesSet = new Set(evidencias.map(e => e.fuenteCorta || e.fuente));
    return fuentesSet.size;
  }, [evidencias]);

  // Lista de fuentes para el dropdown de filtro
  const listaFuentesUnicas = useMemo(() => {
    const fuentes = evidencias.map(e => e.fuenteCorta || e.fuente);
    return Array.from(new Set(fuentes));
  }, [evidencias]);

  // FILTRADO DINÁMICO DE DATOS
  const evidenciasFiltradas = useMemo(() => {
    return evidencias.filter(item => {
      // 1. Filtro por Búsqueda (Fuente, código o fragmento)
      const matchesSearch = 
        item.fragmento.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.fuente.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.codigo.toLowerCase().includes(searchTerm.toLowerCase());

      // 2. Filtro por Origen de incorporación
      const matchesOrigen = origenFilter === 'Todas' || item.incorporacion === origenFilter;

      // 3. Filtro por Fuente
      const matchesFuente = fuenteFilter === 'Todas' || (item.fuenteCorta || item.fuente) === fuenteFilter;

      // TODO: Las fechas se pueden evaluar comparando timestamps si es necesario
      return matchesSearch && matchesOrigen && matchesFuente;
    });
  }, [evidencias, searchTerm, origenFilter, fuenteFilter, fechaDesde, fechaHasta]);

  // LÓGICA DE PAGINACIÓN
  const totalPages = Math.ceil(evidenciasFiltradas.length / itemsPerPage) || 1;
  const currentData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return evidenciasFiltradas.slice(start, start + itemsPerPage);
  }, [evidenciasFiltradas, currentPage]);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6 text-slate-800 font-sans relative">
        
        {/* ENCABEZADO Y TÍTULO DE SECCIÓN */}
        <div className="space-y-1 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2 text-slate-900">
            <Database className="text-blue-600" size={26} />
            <h1 className="text-2xl font-black tracking-tight">Repositorio de evidencias</h1>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Consulte las evidencias registradas durante los procesos de verificación.
          </p>
        </div>

        {/* METRICAS Y CONTADORES REALES EN TARJETAS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* TOTAL EVIDENCIAS */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <Database size={22} />
            </div>
            <div>
              <span className="text-xl font-black text-slate-900 leading-none block">
                {totalEvidencias}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Total de evidencias</span>
            </div>
          </div>

          {/* AUTOMÁTICAS */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <Bot size={22} />
            </div>
            <div>
              <span className="text-xl font-black text-slate-900 leading-none block">
                {totalAutomaticas}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Automáticas</span>
            </div>
          </div>

          {/* MANUALES */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <User size={22} />
            </div>
            <div>
              <span className="text-xl font-black text-slate-900 leading-none block">
                {totalManuales}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Manuales</span>
            </div>
          </div>

          {/* FUENTES DISTINTAS */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
              <FileText size={22} />
            </div>
            <div>
              <span className="text-xl font-black text-slate-900 leading-none block">
                {fuentesDistintasCount}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">Fuentes distintas</span>
            </div>
          </div>

        </div>

        {/* BARRA DE FILTROS Y BÚSQUEDA */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          
          {/* CAMPO BUSCAR */}
          <div className="lg:col-span-4 space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Buscar</label>
            <div className="relative flex items-center">
              <Search className="absolute left-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Fuente, palabra clave o fragmento..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-medium text-slate-800 placeholder-slate-400"
              />
            </div>
          </div>

          {/* ORIGEN DE INCORPORACIÓN */}
          <div className="lg:col-span-2 space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Origen de incorporación</label>
            <select
              value={origenFilter}
              onChange={(e) => { setOrigenFilter(e.target.value); setCurrentPage(1); }}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-medium text-slate-800 cursor-pointer"
            >
              <option value="Todas">Todas</option>
              <option value="Automática">Automática</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          {/* FUENTE */}
          <div className="lg:col-span-3 space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Fuente</label>
            <select
              value={fuenteFilter}
              onChange={(e) => { setFuenteFilter(e.target.value); setCurrentPage(1); }}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-medium text-slate-800 cursor-pointer truncate"
            >
              <option value="Todas">Todas</option>
              {listaFuentesUnicas.map((src, idx) => (
                <option key={idx} value={src}>{src}</option>
              ))}
            </select>
          </div>

          {/* FECHA DESDE Y HASTA */}
          <div className="lg:col-span-3 space-y-1">
            <label className="text-[11px] font-bold text-slate-700">Fecha</label>
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <Calendar className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                <input
                  type="date"
                  value={fechaDesde}
                  onChange={(e) => setFechaDesde(e.target.value)}
                  className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] focus:bg-white focus:outline-none font-medium text-slate-700"
                />
              </div>
              <span className="text-slate-400 text-xs">-</span>
              <div className="relative flex-1">
                <Calendar className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                <input
                  type="date"
                  value={fechaHasta}
                  onChange={(e) => setFechaHasta(e.target.value)}
                  className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[11px] focus:bg-white focus:outline-none font-medium text-slate-700"
                />
              </div>
            </div>
          </div>

        </div>

        {/* TABLA DE EVIDENCIAS REGISTRADAS */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              
              {/* CABECERA */}
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-3.5">Evidencia</th>
                  <th className="p-3.5">Fuente</th>
                  <th className="p-3.5">
                    <div className="flex items-center gap-1 cursor-pointer select-none hover:text-slate-900">
                      <span>Fecha</span>
                      <ArrowUpDown size={12} />
                    </div>
                  </th>
                  <th className="p-3.5 text-center">Incorporación</th>
                  <th className="p-3.5 text-center">Utilizada en</th>
                  <th className="p-3.5 text-center">Acciones</th>
                </tr>
              </thead>

              {/* CUERPO DE LA TABLA */}
              <tbody className="divide-y divide-slate-100 font-medium">
                {currentData.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 text-xs">
                      No se encontraron evidencias que coincidan con los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  currentData.map((row) => {
                    const isSelected = selectedEvidencia?.id === row.id;

                    return (
                      <tr 
                        key={row.id} 
                        className={`hover:bg-slate-50/80 transition-colors ${isSelected ? 'bg-blue-50/40' : ''}`}
                      >
                        {/* CÓDIGO Y FRAGMENTO */}
                        <td className="p-3.5 max-w-xs space-y-1">
                          <span className="font-bold text-blue-700 text-xs block">
                            {row.codigo}
                          </span>
                          <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                            "{row.fragmento}"
                          </p>
                        </td>

                        {/* FUENTE */}
                        <td className="p-3.5 max-w-[200px] space-y-0.5">
                          <span className="font-bold text-slate-800 block text-xs truncate">
                            {row.fuenteCorta || row.fuente}
                          </span>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {row.tipoFuente}
                          </span>
                        </td>

                        {/* FECHA Y HORA */}
                        <td className="p-3.5 whitespace-nowrap text-slate-600 text-[11px]">
                          {row.fecha}
                        </td>

                        {/* INCORPORACIÓN (BADGE AUTOMÁTICA O MANUAL) */}
                        <td className="p-3.5 text-center whitespace-nowrap">
                          {row.incorporacion === 'Automática' ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                              <Bot size={13} />
                              Automática
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                              <User size={13} />
                              Manual
                            </span>
                          )}
                        </td>

                        {/* UTILIZADA EN CASOS */}
                        <td className="p-3.5 text-center font-bold text-slate-700 whitespace-nowrap">
                          {row.casosUso} {row.casosUso === 1 ? 'caso' : 'casos'}
                        </td>

                        {/* BOTÓN ACCIÓN: VER DETALLE */}
                        <td className="p-3.5 text-center whitespace-nowrap">
                          <button
                            onClick={() => setSelectedEvidencia(row)}
                            className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-900 font-bold text-xs hover:underline cursor-pointer active:scale-98"
                          >
                            <Eye size={15} />
                            <span>Ver detalle</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

            </table>
          </div>

          {/* PIE DE TABLA: PAGINACIÓN Y MOSTRANDO REGISTROS */}
          <div className="p-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
            <div>
              Mostrando <span className="font-bold">{currentData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> a <span className="font-bold">{Math.min(currentPage * itemsPerPage, evidenciasFiltradas.length)}</span> de <span className="font-bold">{evidenciasFiltradas.length}</span> evidencias
            </div>

            {/* BOTONES DE PAGINACIÓN */}
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>

              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-7 h-7 rounded-lg font-bold text-xs cursor-pointer ${
                    currentPage === i + 1
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* PANEL LATERAL DESLIZABLE - DETALLE DE EVIDENCIA (IDÉNTICO AL MOCKUP) */}
      {selectedEvidencia && (
        <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-2xs z-50 flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 overflow-y-auto p-6 space-y-6 animate-in slide-in-from-right duration-300">
            
            {/* CABECERA DEL PANEL */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base font-black text-slate-900">Detalle de evidencia</h2>
              <button
                onClick={() => setSelectedEvidencia(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* CÓDIGO, FECHA Y BADGE DE INCORPORACIÓN */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-base font-black text-slate-900 block">
                  {selectedEvidencia.codigo}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  Fecha de registro: {selectedEvidencia.fecha}
                </span>
              </div>

              <div>
                {selectedEvidencia.incorporacion === 'Automática' ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Bot size={13} />
                    Automática
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    <User size={13} />
                    Manual
                  </span>
                )}
              </div>
            </div>

            {/* SECCIÓN 1: FUENTE */}
            <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
              <h3 className="font-bold text-blue-700 flex items-center gap-1">
                <span>1. Fuente</span>
              </h3>

              <div className="space-y-1.5 leading-relaxed">
                <div>
                  <span className="font-bold text-slate-800">Fuente: </span>
                  <span className="text-slate-600">{selectedEvidencia.fuente}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">Tipo de fuente: </span>
                  <span className="text-slate-600">{selectedEvidencia.tipoFuente}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">Título / documento: </span>
                  <span className="text-slate-600">{selectedEvidencia.tituloDocumento}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">Fecha de publicación: </span>
                  <span className="text-slate-600">{selectedEvidencia.fechaPublicacion}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">URL: </span>
                  <a 
                    href={selectedEvidencia.urlFuente} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-blue-600 hover:underline inline-flex items-center gap-1 truncate max-w-[280px] align-bottom font-medium"
                  >
                    <span>{selectedEvidencia.urlFuente}</span>
                    <ExternalLink size={12} className="flex-shrink-0" />
                  </a>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={selectedEvidencia.urlFuente}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-blue-600 text-blue-700 font-bold text-[11px] rounded-xl hover:bg-blue-50 transition-colors"
                >
                  <span>Ver fuente</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>

            {/* SECCIÓN 2: EVIDENCIA REGISTRADA */}
            <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
              <h3 className="font-bold text-blue-700">2. Evidencia registrada</h3>
              
              <div>
                <span className="text-[11px] font-bold text-slate-700 block mb-1">Fragmento utilizado:</span>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 italic font-medium leading-relaxed">
                  "{selectedEvidencia.fragmento}"
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-700 block mb-1">Contexto del fragmento:</span>
                <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                  {selectedEvidencia.contexto}
                </p>
              </div>
            </div>

            {/* SECCIÓN 3: EVALUACIÓN REALIZADA */}
            <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
              <h3 className="font-bold text-blue-700">3. Evaluación realizada</h3>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                      <th className="p-2">Criterio</th>
                      <th className="p-2">Valoración</th>
                      <th className="p-2">Observación del estudiante</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Confiabilidad de la fuente</td>
                      <td className="p-2 text-emerald-700 font-bold">{selectedEvidencia.evaluacion?.confiabilidad?.valor}</td>
                      <td className="p-2">{selectedEvidencia.evaluacion?.confiabilidad?.obs}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Actualidad</td>
                      <td className="p-2 text-emerald-700 font-bold">{selectedEvidencia.evaluacion?.actualidad?.valor}</td>
                      <td className="p-2">{selectedEvidencia.evaluacion?.actualidad?.obs}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Pertinencia</td>
                      <td className="p-2 text-emerald-700 font-bold">{selectedEvidencia.evaluacion?.pertinencia?.valor}</td>
                      <td className="p-2">{selectedEvidencia.evaluacion?.pertinencia?.obs}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Suficiencia</td>
                      <td className="p-2 text-emerald-700 font-bold">{selectedEvidencia.evaluacion?.suficiencia?.valor}</td>
                      <td className="p-2">{selectedEvidencia.evaluacion?.suficiencia?.obs}</td>
                    </tr>
                    <tr>
                      <td className="p-2 font-bold text-slate-800">Contexto</td>
                      <td className="p-2 text-emerald-700 font-bold">{selectedEvidencia.evaluacion?.contexto?.valor}</td>
                      <td className="p-2">{selectedEvidencia.evaluacion?.contexto?.obs}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* SECCIÓN 4: UTILIZADA EN VERIFICACIONES */}
            <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
              <h3 className="font-bold text-blue-700">4. Utilizada en verificaciones</h3>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                      <th className="p-2">Caso</th>
                      <th className="p-2">Afirmación</th>
                      <th className="p-2 text-center">Resultado NLI</th>
                      <th className="p-2">Uso en el caso</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                    {selectedEvidencia.verificacionesUso?.map((ver, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-bold text-blue-700">{ver.caso}</td>
                        <td className="p-2">{ver.afirmacion}</td>
                        <td className="p-2 text-center whitespace-nowrap">
                          {ver.resultadoNLI === 'Refuta' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <XCircle size={12} />
                              Refuta
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <AlertCircle size={12} />
                              No concluyente
                            </span>
                          )}
                        </td>
                        <td className="p-2">{ver.uso}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SECCIÓN 5: OBSERVACIONES DEL ESTUDIANTE */}
            <div className="space-y-2 text-xs">
              <h3 className="font-bold text-blue-700">5. Observaciones del estudiante</h3>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 leading-relaxed font-medium">
                {selectedEvidencia.observacionesEstudiante}
              </div>
            </div>

          </div>
        </div>
      )}

    </MainLayout>
  );
}