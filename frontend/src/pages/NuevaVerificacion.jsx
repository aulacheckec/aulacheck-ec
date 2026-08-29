import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import api from '../api/axios';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Search, 
  FilePlus, 
  ArrowRight, 
  ArrowLeft, 
  Trash2, 
  Check, 
  AlertTriangle,
  Printer,
  Download,
  MessageSquare,
  GraduationCap,
  QrCode,
  ShieldCheck,
  Info,
  BarChart2,
  FlaskConical,
  GitFork,
  FileText,
  Eye,
  Pencil,
  RotateCcw,
  ExternalLink,
  XCircle,
  AlertCircle,
  X,
  Lightbulb,
  Clock,
  Layers,
  CheckSquare
} from 'lucide-react';

export default function NuevaVerificacion() {
  const [searchParams] = useSearchParams();
  const verifIdParam = searchParams.get('id');
  const navigate = useNavigate();

  const [verifId, setVerifId] = useState(verifIdParam || null);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // --- PASO 1 STATE ---
  const [inputType, setInputType] = useState('una_afirmacion');
  const [afirmacionTexto, setAfirmacionTexto] = useState('El 60 % de los hogares ecuatorianos compra agua embotellada de forma regular.');
  const [analisisRealizado, setAnalisisRealizado] = useState(true);

  // --- PASO 2 STATE ---
  const [clasificacionConfirmada, setClasificacionConfirmada] = useState('Numérica');
  const [justificacionClasificacion, setJustificacionClasificacion] = useState('');

  // --- PASO 3 STATE ---
  const [evidencias, setEvidencias] = useState([
    {
      id: 'ev_1',
      fuente: 'INEC',
      tipo: 'Informe estadístico',
      fragmento: 'En 2024, el 18,3 % de los hogares declaró consumir agua embotellada de forma regular (ENEMDU).',
      fecha: '15/06/2025',
      origen: 'Manual',
      url: 'https://www.ecuadorencifras.gob.ec/enemdu-2024',
      nliResultado: 'REFUTA',
      nliPorcentaje: 92
    },
    {
      id: 'ev_2',
      fuente: 'Ecuador Chequea',
      tipo: 'Verificación de hechos',
      fragmento: 'No existe ningún estudio oficial que respalde que el 60 % de los hogares ecuatorianos compra agua embotellada de forma regular.',
      fecha: '20/05/2025',
      origen: 'Automática',
      url: 'https://www.ecuadorchequea.com/agua-embotellada',
      nliResultado: 'SUSTENTA',
      nliPorcentaje: 81
    },
    {
      id: 'ev_3',
      fuente: 'Revista de Salud Pública',
      tipo: 'Artículo científico',
      fragmento: 'El consumo de agua embotellada varía según la región y el nivel socioeconómico del hogar.',
      fecha: '10/03/2025',
      origen: 'Manual',
      url: 'https://www.salud.gob.ec',
      nliResultado: 'NO CONCLUYENTE',
      nliPorcentaje: 67
    }
  ]);

  const [nuevaFuente, setNuevaFuente] = useState('');
  const [nuevaUrl, setNuevaUrl] = useState('');
  const [nuevoFragmento, setNuevoFragmento] = useState('');

  // --- PASO 4 STATE ---
  const [coherenciaRespuestas, setCoherenciaRespuestas] = useState({
    ev_1: 'Sí, es coherente',
    ev_2: 'Sí, es coherente',
    ev_3: 'Sí, es coherente'
  });

  const [justificacionesNLI, setJustificacionesNLI] = useState({
    ev_1: '',
    ev_2: '',
    ev_3: ''
  });

  // --- PASO 5 STATE ---
  const [evidenciasSeleccionadasPaso5, setEvidenciasSeleccionadasPaso5] = useState(['ev_1', 'ev_2']);
  const [veredictoHumano, setVeredictoHumano] = useState('Falso');
  const [justificacionVeredicto, setJustificacionVeredicto] = useState(
    'El informe del INEC (2024) indica que solo el 18,3 % de los hogares consume agua embotellada de forma regular, cifra que contradice directamente la afirmación.\nAunque Ecuador Chequea no presenta un estudio oficial que respalde el 60 %, la evidencia del INEC es suficiente y coherente para determinar que la afirmación es falsa.'
  );

  // --- METADATOS Y RETROALIMENTACIÓN DOCENTE ---
  const [retroalimentacionDocente, setRetroalimentacionDocente] = useState(null);
  const [usuarioCorreo, setUsuarioCorreo] = useState('María Estudiante');
  const [usuarioRol, setUsuarioRol] = useState('Estudiante');
  const [fechaCaso, setFechaCaso] = useState('27/05/2025 14:32');
  const [codigoCasoDoc, setCodigoCasoDoc] = useState('VER-2025-000145');

  useEffect(() => {
    if (verifIdParam) {
      const cargarBorrador = async () => {
        setLoading(true);
        try {
          const res = await api.get(`/verifications/${verifIdParam}`);
          if (res.data && res.data.verificacion) {
            const v = res.data.verificacion;
            setVerifId(v._id);
            setCurrentStep(v.paso_actual || 1);
            setCodigoCasoDoc(v.codigo_caso || 'VER-2025-000145');
            setFechaCaso(v.fecha_creacion || '27/05/2025 14:32');
            setUsuarioCorreo(v.usuario_correo || 'María Estudiante');

            if (v.paso1_afirmacion?.texto_afirmacion) {
              setAfirmacionTexto(v.paso1_afirmacion.texto_afirmacion);
            }
            if (v.paso2_clasificacion?.categoria_seleccionada) {
              setClasificacionConfirmada(v.paso2_clasificacion.categoria_seleccionada);
            }
            if (v.paso3_evidencias && v.paso3_evidencias.length > 0) {
              setEvidencias(v.paso3_evidencias);
            }
            if (v.paso5_veredicto?.veredicto_final) {
              setVeredictoHumano(v.paso5_veredicto.veredicto_final);
              setJustificacionVeredicto(v.paso5_veredicto.justificacion || '');
            }
            if (v.retroalimentacion_docente?.comentario) {
              setRetroalimentacionDocente(v.retroalimentacion_docente);
            }
          }
        } catch (error) {
          console.error("Error al cargar caso desde MongoDB:", error);
        } finally {
          setLoading(false);
        }
      };
      cargarBorrador();
    }
  }, [verifIdParam]);

  const handleAvanzarPaso = async (siguientePaso) => {
    setLoading(true);
    try {
      if (currentStep === 1) {
        if (!verifId) {
          const res = await api.post('/verifications', { afirmacionTexto: afirmacionTexto });
          if (res.data && res.data.verification_id) {
            setVerifId(res.data.verification_id);
            setCodigoCasoDoc(res.data.codigo_caso || 'VER-2025-000145');
          }
        } else {
          await api.put(`/verifications/${verifId}/paso`, { paso_actual: 2 });
        }
      } else if (currentStep === 2 && verifId) {
        await api.put(`/verifications/${verifId}/paso`, { 
          paso_actual: 3, 
          categoria: clasificacionConfirmada 
        });
      } else if (currentStep === 3 && verifId) {
        await api.put(`/verifications/${verifId}/paso`, { 
          paso_actual: 4, 
          evidencias 
        });
      } else if (currentStep === 4 && verifId) {
        await api.put(`/verifications/${verifId}/paso`, { paso_actual: 5 });
      } else if (currentStep === 5 && verifId) {
        await api.put(`/verifications/${verifId}/paso`, { 
          paso_actual: 6, 
          veredicto_final: veredictoHumano, 
          justificacion: justificacionVeredicto 
        });
      }
      setCurrentStep(siguientePaso);
    } catch (error) {
      console.error("Error al guardar paso en MongoDB:", error);
      setCurrentStep(siguientePaso);
    } finally {
      setLoading(false);
    }
  };

  const handleAgregarEvidencia = (e) => {
    e.preventDefault();
    if (!nuevaFuente || !nuevoFragmento) return;

    const nueva = {
      id: `ev_${Date.now()}`,
      fuente: nuevaFuente,
      tipo: 'Registro manual',
      fragmento: nuevoFragmento,
      fecha: new Date().toLocaleDateString('es-EC'),
      origen: 'Manual',
      url: nuevaUrl || '#',
      nliResultado: 'NO CONCLUYENTE',
      nliPorcentaje: 70
    };

    setEvidencias([...evidencias, nueva]);
    setNuevaFuente('');
    setNuevaUrl('');
    setNuevoFragmento('');
  };

  const toggleEvidenciaPaso5 = (id) => {
    if (evidenciasSeleccionadasPaso5.includes(id)) {
      setEvidenciasSeleccionadasPaso5(evidenciasSeleccionadasPaso5.filter(eId => eId !== id));
    } else {
      setEvidenciasSeleccionadasPaso5([...evidenciasSeleccionadasPaso5, id]);
    }
  };

  const pasosTitulos = [
    'Afirmación',
    'Clasificación',
    'Evidencias',
    'Contraste (NLI)',
    'Veredicto',
    'Resultado'
  ];

  const veredictosOpciones = [
    { label: 'Cierto', color: 'emerald', desc: 'La afirmación es verdadera y está respaldada por la evidencia.' },
    { label: 'Falso', color: 'rose', desc: 'La afirmación es falsa y está contradicha por la evidencia.' },
    { label: 'Alterado', color: 'purple', desc: 'La afirmación ha sido manipulada o modificada en su contenido original.' },
    { label: 'Engañoso', color: 'amber', desc: 'La afirmación utiliza información real pero de manera que puede inducir a error.' },
    { label: 'Impreciso', color: 'orange', desc: 'La afirmación contiene información que requiere precisiones o correcciones relevantes.' },
    { label: 'Sátira', color: 'indigo', desc: 'La afirmación es una sátira y no debe interpretarse literalmente.' },
    { label: 'Inverificable', color: 'slate', desc: 'No existe información suficiente para verificar la afirmación.' }
  ];

  return (
    <MainLayout>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #seccion-reporte-oficial, #seccion-reporte-oficial * {
            visibility: visible !important;
          }
          #seccion-reporte-oficial {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 20px !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="space-y-6 max-w-6xl mx-auto font-sans text-slate-800">
        
        {/* STEPPER SUPERIOR */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs no-print">
          <div className="flex items-center justify-between relative">
            {pasosTitulos.map((titulo, idx) => {
              const stepNum = idx + 1;
              const isCompleted = stepNum < currentStep;
              const isCurrent = stepNum === currentStep;

              return (
                <div key={idx} className="flex flex-col items-center z-10">
                  <button
                    onClick={() => stepNum <= currentStep && setCurrentStep(stepNum)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all cursor-pointer ${
                      isCompleted 
                        ? 'bg-emerald-600 text-white shadow-xs' 
                        : isCurrent 
                          ? 'bg-[#055be3] text-white ring-4 ring-blue-100 shadow-xs' 
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? <Check size={18} /> : stepNum}
                  </button>
                  <span className={`text-xs mt-2 font-bold ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {titulo}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {isCompleted ? 'Completado' : isCurrent ? 'En curso' : 'Pendiente'}
                  </span>
                </div>
              );
            })}

            <div className="absolute top-5 left-8 right-8 h-0.5 bg-slate-200 -z-0">
              <div 
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${((currentStep - 1) / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* PASO 1 */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3 text-blue-900 shadow-2xs">
              <div className="p-1 bg-blue-100/80 text-blue-700 rounded-lg flex-shrink-0">
                <Info size={16} />
              </div>
              <p className="text-[11px] font-medium leading-relaxed">
                Escribe una afirmación concreta que pueda contrastarse con evidencia o información verificable.
              </p>
            </div>

            {inputType === 'una_afirmacion' ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                    <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      1. Ingresa la afirmación que deseas verificar
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setInputType('una_afirmacion')}
                        className="p-3 border-2 border-blue-600 bg-blue-50/40 text-blue-900 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <div className="w-4 h-4 rounded-full border-4 border-blue-600 bg-white flex-shrink-0"></div>
                        <span>Una afirmación</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setInputType('un_texto_completo')}
                        className="p-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <div className="w-4 h-4 rounded-full border border-slate-300 bg-white flex-shrink-0"></div>
                        <span>Un texto completo</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Escribe la afirmación:</label>
                      <textarea
                        rows={3}
                        value={afirmacionTexto}
                        onChange={(e) => setAfirmacionTexto(e.target.value)}
                        className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 leading-relaxed"
                        placeholder="La población de Ecuador supera los 18 millones de habitantes..."
                      ></textarea>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-0.5">
                        <span>{afirmacionTexto.length} caracteres</span>
                        <button 
                          type="button"
                          onClick={() => setAfirmacionTexto('')} 
                          className="text-blue-600 font-bold hover:underline cursor-pointer"
                        >
                          Limpiar
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button 
                        type="button"
                        onClick={() => setAnalisisRealizado(true)}
                        className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer active:scale-98"
                      >
                        <Search size={15} />
                        <span>Analizar afirmación</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                    <h3 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-2">
                      ¿Qué hace el sistema en este paso?
                    </h3>
                    <ul className="space-y-2.5 text-slate-600 font-medium text-[11px]">
                      <li className="flex items-start gap-2">
                        <div className="p-1 bg-blue-50 text-blue-600 rounded-md mt-0.5"><Sparkles size={12} /></div>
                        <span><strong>1.</strong> Identifica si la entrada es una afirmación verificable.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="p-1 bg-blue-50 text-blue-600 rounded-md mt-0.5"><Sparkles size={12} /></div>
                        <span><strong>2.</strong> Calcula un puntaje de verificabilidad (confianza).</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="p-1 bg-blue-50 text-blue-600 rounded-md mt-0.5"><Sparkles size={12} /></div>
                        <span><strong>3.</strong> Si es verificable, puedes continuar al siguiente paso.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="p-1 bg-blue-50 text-blue-600 rounded-md mt-0.5"><Sparkles size={12} /></div>
                        <span><strong>4.</strong> Si no es verificable, puedes editar y analizar nuevamente.</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {analisisRealizado && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4 animate-in fade-in">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Resultado del análisis</h3>
                    
                    <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200/80">
                          <tr>
                            <th className="p-3">Afirmación analizada</th>
                            <th className="p-3 text-center">Verificabilidad</th>
                            <th className="p-3 text-center">Confianza (0-1)</th>
                            <th className="p-3">Descripción</th>
                            <th className="p-3 text-center">Usar esta afirmación</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="p-3 font-semibold text-slate-800 max-w-xs">{afirmacionTexto}</td>
                            <td className="p-3 text-center">
                              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[11px]">
                                Verificable
                              </span>
                            </td>
                            <td className="p-3 text-center min-w-[120px]">
                              <div className="flex items-center justify-center gap-2">
                                <span className="font-bold text-slate-700">0,92</span>
                                <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div className="bg-emerald-500 h-full w-[92%]"></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-slate-500 font-medium max-w-xs">
                              La afirmación expresa un hecho que puede ser contrastado con información o evidencia.
                            </td>
                            <td className="p-3 text-center">
                              <div className="w-5 h-5 bg-blue-600 text-white rounded-md flex items-center justify-center mx-auto shadow-2xs">
                                <Check size={14} />
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
                        <CheckCircle2 size={16} />
                        <span>La afirmación es verificable. Puedes continuar al siguiente paso.</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAvanzarPaso(2)}
                        disabled={loading}
                        className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer active:scale-98"
                      >
                        <span>{loading ? 'Guardando...' : 'Continuar al Paso 2: Clasificación'}</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                    <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      1. Ingresa el texto que deseas analizar
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setInputType('una_afirmacion')}
                        className="p-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <div className="w-4 h-4 rounded-full border border-slate-300 bg-white flex-shrink-0"></div>
                        <span>Una afirmación</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setInputType('un_texto_completo')}
                        className="p-3 border-2 border-blue-600 bg-blue-50/40 text-blue-900 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <div className="w-4 h-4 rounded-full border-4 border-blue-600 bg-white flex-shrink-0"></div>
                        <span>Un texto completo</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">
                        Pega o escribe el texto completo (noticia, publicación, párrafo, etc.):
                      </label>
                      <textarea
                        rows={8}
                        value={afirmacionTexto}
                        onChange={(e) => setAfirmacionTexto(e.target.value)}
                        className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 leading-relaxed"
                        placeholder="Según el último informe del Ministerio de Salud, el consumo de agua embotellada en Ecuador ha aumentado..."
                      ></textarea>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-0.5">
                        <span>{afirmacionTexto.length} caracteres</span>
                        <button 
                          type="button"
                          onClick={() => setAfirmacionTexto('')} 
                          className="text-blue-600 font-bold hover:underline cursor-pointer"
                        >
                          Limpiar
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button 
                        type="button"
                        onClick={() => setAnalisisRealizado(true)}
                        className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer active:scale-98"
                      >
                        <Search size={15} />
                        <span>Extraer afirmaciones</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                          2. Afirmaciones identificadas y priorizadas
                        </h2>
                        <p className="text-[10px] text-slate-500 font-medium">
                          Se identificaron <strong className="text-slate-800">5 afirmaciones verificables</strong> y <strong>2 no verificables</strong>.
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded-xl text-[10px] font-bold">
                        <span>Top-K: 5</span>
                      </div>
                    </div>

                    <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200/80 text-[11px]">
                          <tr>
                            <th className="p-2.5 text-center">Posición</th>
                            <th className="p-2.5">Afirmación identificada</th>
                            <th className="p-2.5 text-center">Verificabilidad</th>
                            <th className="p-2.5 text-center">Confianza (0-1)</th>
                            <th className="p-2.5 text-center">Prioridad (1-5)</th>
                            <th className="p-2.5 text-center">Seleccionar</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-[11px]">
                          <tr className="hover:bg-slate-50/60">
                            <td className="p-2.5 text-center">
                              <span className="w-5 h-5 bg-emerald-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">1</span>
                            </td>
                            <td className="p-2.5 font-medium text-slate-800">El consumo de agua embotellada en Ecuador ha aumentado en los últimos años.</td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">Verificable</span>
                            </td>
                            <td className="p-2.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <span className="font-bold">0,92</span>
                                <div className="w-10 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-emerald-500 h-full w-[92%]"></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-2.5 text-center text-amber-500 font-bold whitespace-nowrap">
                              5 ★★★★★
                            </td>
                            <td className="p-2.5 text-center">
                              <input 
                                type="radio" 
                                name="afirmacionSeleccionada" 
                                defaultChecked 
                                className="w-4 h-4 text-blue-600 cursor-pointer" 
                              />
                            </td>
                          </tr>

                          <tr className="hover:bg-slate-50/60">
                            <td className="p-2.5 text-center">
                              <span className="w-5 h-5 bg-emerald-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">2</span>
                            </td>
                            <td className="p-2.5 font-medium text-slate-800">El 60 % de los hogares ecuatorianos compra agua embotellada de forma regular.</td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">Verificable</span>
                            </td>
                            <td className="p-2.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <span className="font-bold">0,84</span>
                                <div className="w-10 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-emerald-500 h-full w-[84%]"></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-2.5 text-center text-amber-500 font-bold whitespace-nowrap">
                              4 ★★★★☆
                            </td>
                            <td className="p-2.5 text-center">
                              <input 
                                type="radio" 
                                name="afirmacionSeleccionada" 
                                className="w-4 h-4 text-blue-600 cursor-pointer" 
                              />
                            </td>
                          </tr>

                          <tr className="hover:bg-slate-50/60">
                            <td className="p-2.5 text-center">
                              <span className="w-5 h-5 bg-emerald-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">3</span>
                            </td>
                            <td className="p-2.5 font-medium text-slate-800">Beber agua embotellada es más saludable que tomar agua del grifo.</td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">Verificable</span>
                            </td>
                            <td className="p-2.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <span className="font-bold">0,73</span>
                                <div className="w-10 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-emerald-500 h-full w-[73%]"></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-2.5 text-center text-amber-500 font-bold whitespace-nowrap">
                              3 ★★★☆☆
                            </td>
                            <td className="p-2.5 text-center">
                              <input 
                                type="radio" 
                                name="afirmacionSeleccionada" 
                                className="w-4 h-4 text-blue-600 cursor-pointer" 
                              />
                            </td>
                          </tr>

                          <tr className="hover:bg-slate-50/60">
                            <td className="p-2.5 text-center">
                              <span className="w-5 h-5 bg-slate-300 text-slate-700 font-bold rounded-full inline-flex items-center justify-center text-[10px]">4</span>
                            </td>
                            <td className="p-2.5 font-medium text-slate-800">Beber agua embotellada ayuda a prevenir enfermedades.</td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">Verificable</span>
                            </td>
                            <td className="p-2.5 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <span className="font-bold">0,68</span>
                                <div className="w-10 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-emerald-500 h-full w-[68%]"></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-2.5 text-center text-amber-500 font-bold whitespace-nowrap">
                              2 ★★☆☆☆
                            </td>
                            <td className="p-2.5 text-center">
                              <input 
                                type="radio" 
                                name="afirmacionSeleccionada" 
                                className="w-4 h-4 text-blue-600 cursor-pointer" 
                              />
                            </td>
                          </tr>

                          <tr className="hover:bg-slate-50/60 bg-slate-50/30 text-slate-400">
                            <td className="p-2.5 text-center font-bold">5</td>
                            <td className="p-2.5 font-medium">El informe del Ministerio de Salud es el más confiable del país.</td>
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 bg-slate-200 text-slate-600 font-bold rounded-full text-[10px]">No verificable</span>
                            </td>
                            <td className="p-2.5 text-center font-bold">0,12</td>
                            <td className="p-2.5 text-center">—</td>
                            <td className="p-2.5 text-center">—</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[11px]">
                      <div className="flex items-center gap-2 text-slate-500 font-medium">
                        <Info size={14} className="text-blue-600" />
                        <span>Las afirmaciones no verificables no se muestran en el Top-K.</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAvanzarPaso(2)}
                        disabled={loading}
                        className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer active:scale-98"
                      >
                        <span>{loading ? 'Guardando...' : 'Continuar al Paso 2: Clasificación'}</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PASO 2 */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3 text-blue-900 shadow-2xs">
              <div className="p-1 bg-blue-100/80 text-blue-700 rounded-lg flex-shrink-0">
                <Info size={16} />
              </div>
              <p className="text-[11px] font-medium leading-relaxed">
                El sistema clasifica la afirmación para determinar la ruta de verificación más adecuada.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-blue-600 text-white rounded-lg flex-shrink-0">
                      <FileText size={16} />
                    </div>
                    <h2 className="text-xs font-bold text-slate-900 tracking-wide">
                      Afirmación seleccionada
                    </h2>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 bg-slate-50/80 p-3 rounded-xl border border-slate-100 italic">
                    "{afirmacionTexto}"
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                  <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2">
                    Clasificación realizada por el sistema
                  </h2>

                  <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200/80 text-[11px]">
                        <tr>
                          <th className="p-3">Tipo de verificación</th>
                          <th className="p-3 text-center">Resultado</th>
                          <th className="p-3">Confianza del modelo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[11px]">
                        <tr className="hover:bg-slate-50/60">
                          <td className="p-3 font-bold text-slate-800 flex items-center gap-2">
                            <span className="p-1.5 bg-amber-100 text-amber-700 rounded-lg"><BarChart2 size={15} /></span>
                            <span>Numérica</span>
                          </td>
                          <td className="p-3 text-center">
                            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">Sí</span>
                          </td>
                          <td className="p-3 min-w-[140px]">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-700">0,91</span>
                              <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-emerald-500 h-full w-[91%]"></div>
                              </div>
                            </div>
                          </td>
                        </tr>

                        <tr className="hover:bg-slate-50/60">
                          <td className="p-3 font-bold text-slate-800 flex items-center gap-2">
                            <span className="p-1.5 bg-purple-100 text-purple-700 rounded-lg"><FlaskConical size={15} /></span>
                            <span>Científica</span>
                          </td>
                          <td className="p-3 text-center">
                            <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 font-bold rounded-full text-[10px]">No</span>
                          </td>
                          <td className="p-3 min-w-[140px]">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-700">0,08</span>
                              <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full w-[8%]"></div>
                              </div>
                            </div>
                          </td>
                        </tr>

                        <tr className="hover:bg-slate-50/60">
                          <td className="p-3 font-bold text-slate-800 flex items-center gap-2">
                            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg"><Search size={15} /></span>
                            <span>Veracidad general</span>
                          </td>
                          <td className="p-3 text-center">
                            <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 font-bold rounded-full text-[10px]">No</span>
                          </td>
                          <td className="p-3 min-w-[140px]">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-700">0,17</span>
                              <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full w-[17%]"></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 bg-amber-500 text-white rounded-lg flex-shrink-0">
                        <GitFork size={16} />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-600 block">Ruta sugerida por el sistema:</span>
                        <strong className="text-amber-800 text-xs font-extrabold">Verificación numérica</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
                      <Info size={14} className="text-amber-600 flex-shrink-0" />
                      <span>Esta ruta será utilizada en el paso de búsqueda de evidencias.</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold text-slate-900">¿Consideras adecuada la clasificación sugerida?</h3>
                  
                  <div className="space-y-3">
                    <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                      <input 
                        type="radio" 
                        name="confirmClasificacion" 
                        checked={clasificacionConfirmada === 'Numérica'} 
                        onChange={() => setClasificacionConfirmada('Numérica')} 
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                      <span>Sí, confirmar clasificación sugerida</span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                      <input 
                        type="radio" 
                        name="confirmClasificacion" 
                        checked={clasificacionConfirmada !== 'Numérica'} 
                        onChange={() => setClasificacionConfirmada('Científica')} 
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                      />
                      <span>No, seleccionar otra clasificación</span>
                    </label>
                  </div>

                  {clasificacionConfirmada !== 'Numérica' && (
                    <div className="space-y-4 pt-2 animate-in fade-in">
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          type="button"
                          onClick={() => setClasificacionConfirmada('Numérica')}
                          className={`p-3 border rounded-xl flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                            clasificacionConfirmada === 'Numérica' 
                              ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-2xs' 
                              : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <BarChart2 size={16} className="text-amber-600" />
                          <span>Numérica</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setClasificacionConfirmada('Científica')}
                          className={`p-3 border rounded-xl flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                            clasificacionConfirmada === 'Científica' 
                              ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-2xs' 
                              : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <FlaskConical size={16} className="text-purple-600" />
                          <span>Científica</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setClasificacionConfirmada('Veracidad general')}
                          className={`p-3 border rounded-xl flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                            clasificacionConfirmada === 'Veracidad general' 
                              ? 'border-blue-600 bg-blue-50/50 text-blue-900 shadow-2xs' 
                              : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <Search size={16} className="text-blue-600" />
                          <span>Veracidad general</span>
                        </button>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-slate-700">
                          ¿Por qué modificas la clasificación? (opcional)
                        </label>
                        <textarea
                          rows={3}
                          value={justificacionClasificacion}
                          onChange={(e) => setJustificacionClasificacion(e.target.value)}
                          placeholder="Explica brevemente la razón de tu cambio..."
                          className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        ></textarea>
                        <span className="text-[10px] text-slate-400 float-right">{justificacionClasificacion.length} / 300 caracteres</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                    <span>Volver al Paso 1: Afirmación</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAvanzarPaso(3)}
                    disabled={loading}
                    className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer active:scale-98"
                  >
                    <span>{loading ? 'Guardando...' : 'Confirmar clasificación y continuar'}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4 text-xs">
                  <div className="flex items-center gap-2 text-blue-700 border-b border-slate-100 pb-2">
                    <Info size={16} />
                    <h3 className="font-bold text-slate-900 text-xs">¿Qué significa cada tipo?</h3>
                  </div>

                  <div className="space-y-3.5 text-[11px] leading-relaxed">
                    <div className="flex gap-2.5 items-start">
                      <div className="p-1.5 bg-amber-100 text-amber-700 rounded-lg flex-shrink-0 mt-0.5"><BarChart2 size={15} /></div>
                      <div>
                        <strong className="text-amber-800 block font-bold">Numérica</strong>
                        <span className="text-slate-600 font-medium">La afirmación contiene cantidades, porcentajes, estadísticas u otros datos cuantificables que requieren contraste.</span>
                      </div>
                    </div>

                    <div className="flex gap-2.5 items-start">
                      <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg flex-shrink-0 mt-0.5"><FlaskConical size={15} /></div>
                      <div>
                        <strong className="text-purple-800 block font-bold">Científica</strong>
                        <span className="text-slate-600 font-medium">La afirmación requiere evidencia científica o académica (estudios, investigaciones, artículos especializados, etc.) para su comprobación.</span>
                      </div>
                    </div>

                    <div className="flex gap-2.5 items-start">
                      <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg flex-shrink-0 mt-0.5"><Search size={15} /></div>
                      <div>
                        <strong className="text-blue-800 block font-bold">Veracidad general</strong>
                        <span className="text-slate-600 font-medium">La afirmación expresa un hecho verificable que no corresponde principalmente a las rutas numérica o científica.</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl flex items-start gap-2 text-emerald-900 text-[11px] font-medium">
                    <CheckCircle2 size={16} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                    <span><strong>Importante:</strong> El modelo sugiere una clasificación basada en análisis automático, pero tú tomas la decisión final.</span>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <h3 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-2">
                    Trazabilidad de la clasificación
                  </h3>

                  <div className="space-y-2 text-[11px]">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Clasificación del modelo:</span>
                      <strong className="text-amber-800 font-bold">Numérica</strong>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Confianza del modelo:</span>
                      <strong className="text-slate-900 font-bold">0,91</strong>
                    </div>

                    <div className="flex justify-between items-center border-t border-slate-100 pt-2">
                      <span className="text-slate-500 font-medium">Clasificación confirmada por el estudiante:</span>
                      <strong className={clasificacionConfirmada ? "text-blue-600 font-extrabold" : "text-purple-600 font-bold"}>
                        {clasificacionConfirmada || 'Pendiente confirmación'}
                      </strong>
                    </div>

                    <div className="border-t border-slate-100 pt-2 space-y-0.5">
                      <span className="text-slate-500 font-medium block">Justificación del cambio:</span>
                      <p className="text-slate-700 font-semibold italic">
                        {justificacionClasificacion || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PASO 3 */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Afirmación seleccionada</span>
                <p className="text-xs font-semibold text-slate-800 italic">
                  "{afirmacionTexto}"
                </p>
              </div>

              <div className="lg:col-span-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Clasificación confirmada</span>
                <span className="inline-block px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[11px]">
                  {clasificacionConfirmada}
                </span>
                <div className="text-[10px] text-slate-500 font-medium pt-1">
                  Ruta de verificación: <strong className="text-blue-600 font-bold">Verificación {clasificacionConfirmada.toLowerCase()}</strong>
                </div>
              </div>

              <div className="lg:col-span-4 bg-blue-50/70 p-4 rounded-2xl border border-blue-100 flex items-center gap-3 text-blue-900 shadow-2xs">
                <Info size={18} className="text-blue-600 flex-shrink-0" />
                <p className="text-[11px] font-medium leading-relaxed">
                  Puede incorporar varias evidencias provenientes de distintas fuentes. La decisión final deberá considerar el conjunto de evidencias disponibles.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900">
                    A. Buscar automáticamente (fuentes integradas)
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    Utilice los filtros para buscar verificaciones y evidencias en fuentes integradas mediante nuestros servicios/API.
                  </p>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">Consulta (precargada con la afirmación)</label>
                    <input
                      type="text"
                      value={afirmacionTexto}
                      onChange={(e) => setAfirmacionTexto(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-1">Fuente</label>
                      <select className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[10px]">
                        <option>Todas las fuentes</option>
                        <option>Google Fact Check</option>
                        <option>Ecuador Chequea</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-1">Fecha desde</label>
                      <input type="date" defaultValue="2020-01-01" className="w-full p-1 bg-slate-50 border border-slate-200 rounded-lg text-[10px]" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-1">Fecha hasta</label>
                      <input type="date" defaultValue="2026-12-31" className="w-full p-1 bg-slate-50 border border-slate-200 rounded-lg text-[10px]" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">Términos adicionales (opcional)</label>
                    <input
                      type="text"
                      placeholder="Ej.: consumo, agua, hogares, Ecuador..."
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>

                  <button type="button" className="w-full py-2 bg-[#055be3] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-2xs transition-all cursor-pointer">
                    Buscar verificaciones
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    B. Resultados encontrados
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    Revise los resultados y seleccione los que desea incorporar como evidencia.
                  </p>
                </div>

                <div className="border border-slate-200/80 rounded-xl overflow-hidden text-[11px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                      <tr>
                        <th className="p-2">Fuente</th>
                        <th className="p-2">Resultado encontrado</th>
                        <th className="p-2 text-center">Fecha</th>
                        <th className="p-2 text-center">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-slate-800">Google Fact Check</td>
                        <td className="p-2 text-slate-600 line-clamp-2">Verificación: "El 60 % de los hogares no compra agua embotellada de forma regular..."</td>
                        <td className="p-2 text-center text-slate-400">15/06/2025</td>
                        <td className="p-2 text-center">
                          <input type="radio" name="selectEvidenciaBusqueda" className="w-4 h-4 text-blue-600 cursor-pointer" />
                        </td>
                      </tr>
                      <tr className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-slate-800">Ecuador Chequea</td>
                        <td className="p-2 text-slate-600 line-clamp-2">Análisis: Datos del INEC muestran que el consumo habitual no supera el 20 %...</td>
                        <td className="p-2 text-center text-slate-400">10/04/2024</td>
                        <td className="p-2 text-center">
                          <input type="radio" name="selectEvidenciaBusqueda" className="w-4 h-4 text-blue-600 cursor-pointer" />
                        </td>
                      </tr>
                      <tr className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-slate-800">Ecuador Verifica</td>
                        <td className="p-2 text-slate-600 line-clamp-2">Chequeo: El consumo varía según la región y el nivel socioeconómico.</td>
                        <td className="p-2 text-center text-slate-400">22/02/2024</td>
                        <td className="p-2 text-center">
                          <input type="radio" name="selectEvidenciaBusqueda" className="w-4 h-4 text-blue-600 cursor-pointer" />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-400 font-medium">0 resultado seleccionado</span>
                  <button type="button" className="px-3 py-1.5 bg-slate-200 text-slate-600 font-bold rounded-xl text-xs cursor-not-allowed">
                    Incorporar como evidencia
                  </button>
                </div>
              </div>

              <form onSubmit={handleAgregarEvidencia} className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    C. Registrar evidencia manualmente
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    Si la información que encontró está en una fuente no integrada, regístrela aquí.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Fuente *</label>
                    <input
                      type="text"
                      placeholder="Ej.: INEC, Banco Central, Artículo científico..."
                      value={nuevaFuente}
                      onChange={(e) => setNuevaFuente(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">URL o referencia *</label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={nuevaUrl}
                        onChange={(e) => setNuevaUrl(e.target.value)}
                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Fecha *</label>
                      <input
                        type="date"
                        className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-0.5">Fragmento o dato utilizado *</label>
                    <textarea
                      rows={3}
                      placeholder="Pegue o escribe el fragmento o dato que utilizará para verificar la afirmación."
                      value={nuevoFragmento}
                      onChange={(e) => setNuevoFragmento(e.target.value)}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                      required
                    ></textarea>
                    <span className="text-[10px] text-slate-400 float-right">{nuevoFragmento.length}/2000 caracteres</span>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button type="submit" className="px-4 py-2 bg-[#055be3] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-2xs flex items-center gap-1.5 cursor-pointer">
                      <FilePlus size={14} /> Guardar evidencia
                    </button>
                  </div>
                </div>
              </form>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    D. Evidencias incorporadas
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Aquí se listan todas las evidencias que ha incorporado para esta verificación.
                  </p>
                </div>

                <div className="border border-slate-200/80 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
                      <tr>
                        <th className="p-3 text-center">N.°</th>
                        <th className="p-3">Fuente</th>
                        <th className="p-3">Fragmento o dato utilizado</th>
                        <th className="p-3 text-center">Fecha</th>
                        <th className="p-3 text-center">Origen</th>
                        <th className="p-3 text-center">Evaluación</th>
                        <th className="p-3 text-center">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[11px]">
                      {evidencias.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-slate-50/60">
                          <td className="p-3 font-bold text-slate-900 text-center">{idx + 1}</td>
                          <td className="p-3 font-bold text-slate-800 whitespace-nowrap">{item.fuente}</td>
                          <td className="p-3 max-w-xs text-slate-700 font-medium">"{item.fragmento}"</td>
                          <td className="p-3 text-center text-slate-400 whitespace-nowrap">{item.fecha}</td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold rounded-full text-[10px]">
                              {item.origen === 'Automática' ? 'Automática (API)' : 'Manual'}
                            </span>
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                              <CheckCircle2 size={13} /> Evaluada
                            </span>
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center gap-2">
                              <button type="button" className="text-blue-600 hover:text-blue-800 p-1 cursor-pointer" title="Ver detalle"><Eye size={15} /></button>
                              <button type="button" className="text-slate-500 hover:text-slate-800 p-1 cursor-pointer" title="Editar"><Pencil size={14} /></button>
                              <button type="button" onClick={() => setEvidencias(evidencias.filter(e => e.id !== item.id))} className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer" title="Eliminar"><Trash2 size={15} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-1">
                  <button type="button" onClick={() => setInputType('un_texto_completo')} className="px-3 py-1.5 border border-blue-600 text-blue-700 hover:bg-blue-50 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer">
                    <span>+ Agregar otra evidencia</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <h3 className="font-bold text-blue-800 text-xs border-b border-slate-100 pb-2">
                    ¿Qué es fuente y qué es evidencia?
                  </h3>

                  <div className="space-y-3 text-[11px] leading-relaxed">
                    <div className="flex gap-2 items-start">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-1 flex-shrink-0"></div>
                      <div>
                        <strong className="text-slate-900 block font-bold">Fuente:</strong>
                        <span className="text-slate-600 font-medium">Recurso del que procede la información (por ejemplo, INEC, Ecuador Chequea, un organismo oficial, un artículo científico).</span>
                      </div>
                    </div>

                    <div className="flex gap-2 items-start">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-1 flex-shrink-0"></div>
                      <div>
                        <strong className="text-slate-900 block font-bold">Evidencia:</strong>
                        <span className="text-slate-600 font-medium">Dato, fragmento textual o información específica obtenida de una fuente que será utilizada para verificar la afirmación.</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl flex items-start gap-2 text-emerald-900 text-[11px] font-medium">
                    <CheckCircle2 size={16} className="text-emerald-700 flex-shrink-0 mt-0.5" />
                    <span><strong>Importante:</strong> No avance al siguiente paso hasta incorporar al menos una evidencia textual válida.</span>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <h3 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-2">
                    Evaluación de la evidencia
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Cada evidencia debe ser evaluada por usted antes de ser utilizada en el contraste.
                  </p>

                  <div className="space-y-2 text-[11px] font-semibold text-slate-700">
                    <div className="flex items-center gap-2 text-emerald-700">
                      <CheckCircle2 size={15} />
                      <span>Confiabilidad y actualidad de la fuente</span>
                    </div>
                    <div className="flex items-center gap-2 text-emerald-700">
                      <CheckCircle2 size={15} />
                      <span>Pertinencia, suficiencia y contexto de la evidencia</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeft size={16} />
                <span>Volver al Paso 2: Clasificación</span>
              </button>

              <button
                type="button"
                onClick={() => handleAvanzarPaso(4)}
                disabled={evidencias.length === 0 || loading}
                className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-50 active:scale-98"
              >
                <span>{loading ? 'Guardando...' : 'Continuar al Paso 4: Contraste (NLI)'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* PASO 4 */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Afirmación en análisis</span>
                <p className="text-xs font-bold text-slate-900 bg-slate-50/80 p-3 rounded-xl border border-slate-100 italic">
                  "{afirmacionTexto}"
                </p>
                <div className="flex items-center gap-4 text-[10px] text-slate-500 font-medium pt-1">
                  <span>Clasificación: <strong className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">{clasificacionConfirmada}</strong></span>
                  <span>Ruta: <strong className="text-blue-600 font-bold">Verificación {clasificacionConfirmada.toLowerCase()}</strong></span>
                  <span>Evidencias incorporadas: <strong className="text-slate-900 font-bold">{evidencias.length}</strong></span>
                </div>
              </div>

              <div className="lg:col-span-5 bg-blue-50/70 p-5 rounded-2xl border border-blue-100 flex items-center gap-3 text-blue-900 shadow-2xs">
                <Info size={20} className="text-blue-600 flex-shrink-0" />
                <p className="text-[11px] font-medium leading-relaxed">
                  El modelo NLI analiza la relación semántica entre la afirmación y cada evidencia de manera individual.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-5">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                        Resultados del contraste
                      </h2>
                      <p className="text-[10px] text-slate-500 font-medium">
                        Cada evidencia se contrasta individualmente con la afirmación.
                      </p>
                    </div>

                    <button 
                      type="button" 
                      onClick={() => {}} 
                      className="px-3 py-1.5 border border-blue-600 text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                    >
                      <RotateCcw size={13} />
                      <span>Actualizar resultados</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {evidencias.map((item, idx) => {
                      const idEv = item.id || `ev_${idx + 1}`;
                      const nliRes = item.nliResultado || (idx === 0 ? 'REFUTA' : idx === 1 ? 'SUSTENTA' : 'NO CONCLUYENTE');
                      const nliPct = item.nliPorcentaje || (idx === 0 ? 92 : idx === 1 ? 81 : 67);

                      return (
                        <div key={idEv} className="p-4 border border-slate-200/80 rounded-2xl bg-white shadow-2xs space-y-3">
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                            <div className="md:col-span-3 space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 bg-blue-600 text-white font-bold rounded-full flex items-center justify-center text-[10px]">
                                  {idx + 1}
                                </span>
                                <strong className="text-xs font-bold text-slate-900">{item.fuente}</strong>
                              </div>
                              <p className="text-[10px] text-slate-400 font-medium">Fecha: {item.fecha}</p>
                              <p className="text-[10px] text-slate-400 font-medium">Tipo: {item.tipo || 'Informe estadístico'}</p>
                              <a 
                                href={item.url || '#'} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1 pt-1"
                              >
                                Ver fuente <ExternalLink size={10} />
                              </a>
                            </div>

                            <div className="md:col-span-4 space-y-1">
                              <span className="text-[10px] font-bold text-slate-500 uppercase block">Fragmento de la evidencia utilizada</span>
                              <p className="text-[11px] text-slate-700 font-medium leading-relaxed italic bg-slate-50/60 p-2.5 rounded-xl border border-slate-100">
                                "{item.fragmento}"
                              </p>
                            </div>

                            <div className="md:col-span-2 text-center space-y-1.5">
                              <span className="text-[10px] font-bold text-slate-500 uppercase block">Resultado del modelo (NLI)</span>
                              
                              {nliRes === 'REFUTA' && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-800 font-extrabold rounded-full text-[10px]">
                                  <XCircle size={13} className="text-rose-600" /> REFUTA
                                </span>
                              )}

                              {nliRes === 'SUSTENTA' && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 font-extrabold rounded-full text-[10px]">
                                  <CheckCircle2 size={13} className="text-emerald-600" /> SUSTENTA
                                </span>
                              )}

                              {nliRes === 'NO CONCLUYENTE' && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-900 font-extrabold rounded-full text-[10px]">
                                  <AlertCircle size={13} className="text-amber-600" /> NO CONCLUYENTE
                                </span>
                              )}

                              <div className="pt-1">
                                <span className="text-[10px] text-slate-500 font-medium block">Coherencia (según contenido)</span>
                                <div className="flex items-center justify-center gap-1.5 mt-0.5">
                                  <span className="font-extrabold text-xs text-slate-900">{nliPct} %</span>
                                  <div className="w-14 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full rounded-full bg-emerald-500" 
                                      style={{ width: `${nliPct}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="md:col-span-3 space-y-2 text-[11px]">
                              <label className="block font-bold text-slate-800 text-[10px] leading-tight">
                                ¿El resultado del modelo es coherente con el contenido de la evidencia?
                              </label>

                              <div className="space-y-1">
                                {['Sí, es coherente', 'No, no es coherente', 'No se puede determinar'].map((opcion) => (
                                  <label key={opcion} className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 text-[10px]">
                                    <input 
                                      type="radio" 
                                      name={`coherencia_${idEv}`} 
                                      checked={(coherenciaRespuestas[idEv] || 'Sí, es coherente') === opcion} 
                                      onChange={() => setCoherenciaRespuestas({ ...coherenciaRespuestas, [idEv]: opcion })}
                                      className="w-3.5 h-3.5 text-blue-600 cursor-pointer"
                                    />
                                    <span>{opcion}</span>
                                  </label>
                                ))}
                              </div>

                              <div className="pt-1">
                                <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Justificación (opcional)</label>
                                <textarea
                                  rows={2}
                                  value={justificacionesNLI[idEv] || ''}
                                  onChange={(e) => setJustificacionesNLI({ ...justificacionesNLI, [idEv]: e.target.value })}
                                  placeholder="Explique brevemente su observación (opcional)"
                                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-medium"
                                ></textarea>
                                <span className="text-[9px] text-slate-400 float-right">{(justificacionesNLI[idEv] || '').length}/500 caracteres</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl flex items-center gap-2 text-blue-900 text-[11px] font-medium">
                    <Info size={16} className="text-blue-600 flex-shrink-0" />
                    <span>Recuerde: El modelo NLI identifica la relación entre la afirmación y cada evidencia. El veredicto final lo determinará usted en los próximos pasos.</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(3)}
                    className="px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                    <span>Volver al Paso 3: Evidencias</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAvanzarPaso(5)}
                    disabled={loading}
                    className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer active:scale-98"
                  >
                    <span>{loading ? 'Guardando...' : 'Continuar al Paso 5: Veredicto'}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-blue-700 border-b border-slate-100 pb-2">
                    <Info size={16} />
                    <h3 className="font-bold text-slate-900 text-xs">¿Qué significa la coherencia?</h3>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    Indica si, después de revisar la afirmación, la evidencia y el resultado del modelo NLI, considera que la relación identificada por el sistema corresponde con el contenido de la evidencia.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-blue-700 border-b border-slate-100 pb-2">
                    <Info size={16} />
                    <h3 className="font-bold text-slate-900 text-xs">¿Qué significa "No se puede determinar"?</h3>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    Seleccione esta opción cuando la evidencia disponible no permita establecer con claridad si el resultado del contraste realizado por el modelo es coherente.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-emerald-700 border-b border-slate-100 pb-2">
                    <CheckCircle2 size={16} />
                    <h3 className="font-bold text-slate-900 text-xs">Importante</h3>
                  </div>

                  <div className="space-y-2 text-[11px] text-slate-600 font-medium leading-relaxed">
                    <p>Los resultados del modelo NLI son un apoyo al análisis.</p>
                    <p>El veredicto final será determinado por usted en los próximos pasos.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 5: VEREDICTO (DISEÑO EXACTO SEGÚN MOCKUP) */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Paso 5: Veredicto</h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Revise los resultados automáticos (modelo de veracidad y NLI) y las evidencias. Luego, emita su veredicto final sobre la afirmación.
                </p>
              </div>

              <button 
                type="button"
                className="px-3.5 py-1.5 border border-blue-600 text-blue-700 hover:bg-blue-50 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
              >
                <HelpCircle size={15} />
                <span>¿Cómo se emite el veredicto?</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      A. Predicción automática de veracidad (Verificar Noticia)
                    </h3>
                    <Info size={14} className="text-slate-400" />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Resultado del modelo de IA entrenado para detectar desinformación en noticias.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-6 bg-rose-50/70 border border-rose-100 rounded-2xl p-4 text-center space-y-2">
                    <span className="text-[10px] font-bold text-slate-600 block">Resultado del modelo:</span>
                    
                    <div className="w-12 h-12 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto shadow-xs">
                      <X size={28} strokeWidth={3} />
                    </div>

                    <div className="text-xl font-black text-rose-600 tracking-wider">
                      FALSO
                    </div>

                    <span className="text-[11px] font-bold text-slate-700 block">
                      Confianza del modelo: 0.87 (87 %)
                    </span>
                  </div>

                  <div className="sm:col-span-6 space-y-2 text-[10px] font-bold text-slate-700">
                    <span className="block text-[11px] font-extrabold text-slate-900 mb-1">¿Cómo se obtuvo este resultado?</span>
                    
                    <div className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 size={14} />
                      <span>Análisis semántico del contenido</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 size={14} />
                      <span>Comparación con patrones de desinformación</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 size={14} />
                      <span>Evaluación de coherencia y contexto</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 size={14} />
                      <span>Clasificación automática con IA (RoBERTa)</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl flex items-center gap-2 text-blue-900 text-[10px] font-medium">
                  <Info size={15} className="text-blue-600 flex-shrink-0" />
                  <span>La predicción automática es un apoyo para su análisis. El veredicto final siempre corresponde al criterio humano del verificador.</span>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      B. Resumen del contraste NLI (Afirmación vs. Evidencias)
                    </h3>
                    <Info size={14} className="text-slate-400" />
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Relación de cada evidencia con la afirmación.
                  </p>
                </div>

                <div className="border border-slate-200/80 rounded-xl overflow-hidden text-[11px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 text-[10px]">
                      <tr>
                        <th className="p-2.5 text-center">#</th>
                        <th className="p-2.5">Fuente de la evidencia</th>
                        <th className="p-2.5 text-center">Resultado NLI</th>
                        <th className="p-2.5 text-center">Coherencia según su revisión</th>
                        <th className="p-2.5 text-center">Confianza NLI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr className="hover:bg-slate-50/60">
                        <td className="p-2.5 text-center">
                          <span className="w-5 h-5 bg-blue-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">1</span>
                        </td>
                        <td className="p-2.5">
                          <strong className="block text-slate-900">INEC</strong>
                          <span className="text-[10px] text-slate-400 font-medium">Informe estadístico (15/06/2025)</span>
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-100 text-rose-800 font-bold rounded-full text-[10px]">
                            <XCircle size={12} className="text-rose-600" /> REFUTA
                          </span>
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                            <CheckCircle2 size={13} /> Sí, es coherente
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-extrabold text-slate-900">
                          92 %
                        </td>
                      </tr>

                      <tr className="hover:bg-slate-50/60">
                        <td className="p-2.5 text-center">
                          <span className="w-5 h-5 bg-blue-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">2</span>
                        </td>
                        <td className="p-2.5">
                          <strong className="block text-slate-900">Ecuador Chequea</strong>
                          <span className="text-[10px] text-slate-400 font-medium">Verificación de hechos (20/05/2025)</span>
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">
                            <CheckCircle2 size={12} className="text-emerald-600" /> SUSTENTA
                          </span>
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                            <CheckCircle2 size={13} /> Sí, es coherente
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-extrabold text-slate-900">
                          81 %
                        </td>
                      </tr>

                      <tr className="hover:bg-slate-50/60">
                        <td className="p-2.5 text-center">
                          <span className="w-5 h-5 bg-blue-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">3</span>
                        </td>
                        <td className="p-2.5">
                          <strong className="block text-slate-900">Revista de Salud Pública</strong>
                          <span className="text-[10px] text-slate-400 font-medium">Artículo científico (10/03/2025)</span>
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-100 text-amber-900 font-bold rounded-full text-[10px]">
                            <AlertCircle size={12} className="text-amber-600" /> NO CONCLUYENTE
                          </span>
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                            <CheckCircle2 size={13} /> Sí, es coherente
                          </span>
                        </td>
                        <td className="p-2.5 text-center font-extrabold text-slate-900">
                          67 %
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    C. Seleccione las evidencias que fundamentan su decisión *
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    Elija al menos una evidencia que use para justificar su veredicto final.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {evidencias.map((item, idx) => {
                    const isChecked = evidenciasSeleccionadasPaso5.includes(item.id);

                    return (
                      <div 
                        key={item.id} 
                        onClick={() => toggleEvidenciaPaso5(item.id)}
                        className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          isChecked 
                            ? 'border-blue-600 bg-blue-50/40 text-slate-900' 
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 text-xs font-bold">
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                            isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'
                          }`}>
                            {isChecked && <Check size={12} strokeWidth={3} />}
                          </div>
                          <span className="w-4 h-4 bg-blue-600 text-white rounded-full inline-flex items-center justify-center text-[9px] font-bold">
                            {idx + 1}
                          </span>
                          <span className="text-[11px]">{item.fuente} – <span className="font-normal text-slate-500">{item.tipo || 'Informe'} ({item.fecha})</span></span>
                        </div>

                        <a 
                          href={item.url || '#'} 
                          target="_blank" 
                          rel="noreferrer" 
                          onClick={(e) => e.stopPropagation()}
                          className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1 border border-slate-200 bg-white px-2 py-0.5 rounded-lg"
                        >
                          Ver fuente <ExternalLink size={10} />
                        </a>
                      </div>
                    );
                  })}
                </div>

                <span className="text-[10px] text-slate-400 font-medium block pt-1">
                  Las evidencias seleccionadas se mostrarán en el resultado final.
                </span>
              </div>

              <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    D. Emita su veredicto final (criterio humano) *
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    Seleccione el veredicto que mejor corresponda a la afirmación.
                  </p>
                </div>

                <div className="space-y-1.5">
                  {veredictosOpciones.map((op) => {
                    const isSelected = veredictoHumano === op.label;

                    return (
                      <label 
                        key={op.label} 
                        className={`p-2 border rounded-xl flex items-start gap-2.5 cursor-pointer transition-all ${
                          isSelected ? 'border-blue-600 bg-blue-50/40' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input 
                          type="radio" 
                          name="opcionVeredictoFinal" 
                          checked={isSelected} 
                          onChange={() => setVeredictoHumano(op.label)} 
                          className="w-3.5 h-3.5 text-blue-600 cursor-pointer mt-0.5"
                        />
                        <div className="text-xs">
                          <strong className={`font-extrabold text-[11px] block ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>
                            {op.label}
                          </strong>
                          <span className="text-[10px] text-slate-500 font-medium leading-tight block">
                            {op.desc}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                      E. Justifique su veredicto *
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                      Explique por qué, con base en las evidencias y resultados, este es el veredicto correcto.
                    </p>
                  </div>

                  <div>
                    <textarea
                      rows={8}
                      value={justificacionVeredicto}
                      onChange={(e) => setJustificacionVeredicto(e.target.value)}
                      className="w-full p-3 bg-slate-50/60 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 leading-relaxed"
                      placeholder="Explique detalladamente la razón de su decisión..."
                      required
                    ></textarea>
                    <span className="text-[10px] text-slate-400 float-right pt-0.5">{justificacionVeredicto.length}/1000 caracteres</span>
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl flex items-start justify-between gap-2 text-amber-900 text-[11px] font-medium">
                  <div className="space-y-1">
                    <strong className="font-extrabold text-amber-900 block text-xs">Recuerde:</strong>
                    <ul className="list-disc list-inside space-y-0.5 text-[10px] text-amber-800 font-medium">
                      <li>Seleccione al menos una evidencia.</li>
                      <li>Su veredicto debe estar sustentado en las evidencias seleccionadas.</li>
                      <li>La decisión final es siempre humana.</li>
                    </ul>
                  </div>

                  <Lightbulb size={20} className="text-amber-500 flex-shrink-0 mt-1" />
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-amber-50/80 border border-amber-200/80 rounded-2xl flex items-center gap-2 text-amber-900 shadow-2xs text-xs font-medium">
              <AlertTriangle size={18} className="text-amber-600 flex-shrink-0" />
              <span>Revise cuidadosamente su decisión. Una vez confirmada, el veredicto quedará registrado y pasará al Paso 6 (Resultado).</span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeft size={16} />
                <span>Volver al Paso 4: Contraste</span>
              </button>

              <button
                type="button"
                onClick={() => handleAvanzarPaso(6)}
                disabled={!justificacionVeredicto || evidenciasSeleccionadasPaso5.length === 0 || loading}
                className="bg-[#055be3] hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-xl flex items-center gap-2 text-xs shadow-2xs transition-all cursor-pointer disabled:opacity-50 active:scale-98"
              >
                <span>{loading ? 'Guardando...' : 'Confirmar veredicto y continuar'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 6: RESULTADO FINAL (DISEÑO EXACTO SEGÚN MOCKUP) */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 6 && (
          <div className="space-y-6">
            
            {/* Header del Paso 6 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Paso 6: Resultado</h2>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-extrabold rounded-full text-xs">
                  Completado
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 font-medium -mt-4">
              Se presenta el resultado final de la verificación, el resumen del proceso y la trazabilidad completa.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* COLUMNA IZQUIERDA DETALLES Y TRACEABILIDAD (8 COLS) */}
              <div className="lg:col-span-8 space-y-5">
                
                {/* 1. CUATRO TARJETAS SUPERIORES DE RESULTADOS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  
                  {/* Afirmación verificada */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Afirmación verificada</span>
                      <p className="text-[11px] font-bold text-slate-900 italic pt-1 leading-snug">
                        "{afirmacionTexto}"
                      </p>
                    </div>

                    <div className="space-y-1 text-[10px] text-slate-500 font-medium border-t border-slate-100 pt-2">
                      <div className="flex items-center gap-1">
                        <span>Clasificación:</span>
                        <strong className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold">{clasificacionConfirmada}</strong>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Fecha de cierre:</span>
                        <strong className="text-slate-700 font-bold">{fechaCaso}</strong>
                      </div>
                      <div className="flex items-center gap-1">
                        <span>Caso ID:</span>
                        <strong className="text-slate-900 font-extrabold">{codigoCasoDoc}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Predicción automática */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs text-center space-y-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Predicción automática del modelo</span>
                      <span className="text-[9px] text-blue-600 font-bold block">(Verificar Noticia)</span>
                    </div>

                    <div className="space-y-1 my-auto">
                      <div className="w-10 h-10 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto shadow-xs">
                        <X size={24} strokeWidth={3} />
                      </div>
                      <div className="text-lg font-black text-rose-600 tracking-wider">
                        FALSO
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-medium border-t border-slate-100 pt-2">
                      <span>Confianza del modelo:</span>
                      <strong className="block text-slate-800 font-extrabold">0.87 (87 %)</strong>
                      <span className="text-[9px] text-purple-700 font-bold">Modelo: RoBERTa (Veracidad)</span>
                    </div>
                  </div>

                  {/* Veredicto humano final */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs text-center space-y-2 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Veredicto humano final</span>

                    <div className="space-y-1 my-auto">
                      <div className="w-10 h-10 bg-rose-600 text-white rounded-full flex items-center justify-center mx-auto shadow-xs">
                        <X size={24} strokeWidth={3} />
                      </div>
                      <div className="text-lg font-black text-rose-600 tracking-wider">
                        FALSO
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-500 font-medium border-t border-slate-100 pt-2">
                      <span>Emitido por: <strong className="text-slate-800 font-bold block">{usuarioCorreo}</strong></span>
                      <span>Rol: <strong className="text-slate-700 font-bold">{usuarioRol}</strong></span>
                    </div>
                  </div>

                  {/* Coincidencia */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs text-center space-y-2 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Coincidencia</span>

                    <div className="space-y-1 my-auto">
                      <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-xs">
                        <Check size={24} strokeWidth={3} />
                      </div>
                      <div className="text-lg font-black text-emerald-700 tracking-wider">
                        SÍ
                      </div>
                    </div>

                    <p className="text-[9px] text-slate-500 font-medium border-t border-slate-100 pt-2 leading-tight">
                      El veredicto humano coincide con la predicción del modelo.
                    </p>
                  </div>

                </div>

                {/* 2. RESUMEN DEL PROCESO */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Resumen del proceso
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-[10px] font-medium text-slate-600">
                    <div className="p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                      <FilePlus size={16} className="mx-auto text-blue-600" />
                      <span className="block text-[9px] text-slate-400">Evidencias incorporadas</span>
                      <strong className="text-sm font-black text-slate-900 block">{evidencias.length}</strong>
                    </div>

                    <div className="p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                      <CheckSquare size={16} className="mx-auto text-blue-600" />
                      <span className="block text-[9px] text-slate-400">Evidencias utilizadas en el veredicto</span>
                      <strong className="text-sm font-black text-slate-900 block">{evidenciasSeleccionadasPaso5.length}</strong>
                    </div>

                    <div className="p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                      <GitFork size={16} className="mx-auto text-blue-600" />
                      <span className="block text-[9px] text-slate-400">Contrastes NLI realizados</span>
                      <strong className="text-sm font-black text-slate-900 block">{evidencias.length}</strong>
                    </div>

                    <div className="p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                      <ShieldCheck size={16} className="mx-auto text-blue-600" />
                      <span className="block text-[9px] text-slate-400">Predicción del modelo (Verificar Noticia)</span>
                      <strong className="text-xs font-black text-rose-600 block">Falso</strong>
                    </div>

                    <div className="p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                      <GraduationCap size={16} className="mx-auto text-blue-600" />
                      <span className="block text-[9px] text-slate-400">Veredicto humano final</span>
                      <strong className="text-xs font-black text-rose-600 block">Falso</strong>
                    </div>

                    <div className="p-2.5 bg-slate-50/80 border border-slate-100 rounded-xl space-y-1">
                      <CheckCircle2 size={16} className="mx-auto text-emerald-600" />
                      <span className="block text-[9px] text-slate-400">Estado del caso</span>
                      <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[9px]">Completado</span>
                    </div>
                  </div>
                </div>

                {/* 3. EVIDENCIAS UTILIZADAS EN EL VEREDICTO */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Evidencias utilizadas en el veredicto
                  </h3>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                    
                    {/* Tabla de Evidencias */}
                    <div className="lg:col-span-8 border border-slate-200/80 rounded-xl overflow-hidden text-[11px]">
                      <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 text-[10px]">
                          <tr>
                            <th className="p-2.5 text-center">#</th>
                            <th className="p-2.5">Fuente</th>
                            <th className="p-2.5">Fragmento relevante</th>
                            <th className="p-2.5 text-center">Resultado NLI</th>
                            <th className="p-2.5 text-center">Coherencia (estudiante)</th>
                            <th className="p-2.5 text-center">URL / Acceso</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {evidencias.filter(e => evidenciasSeleccionadasPaso5.includes(e.id)).map((item, idx) => (
                            <tr key={item.id} className="hover:bg-slate-50/60">
                              <td className="p-2.5 text-center font-bold">
                                <span className="w-5 h-5 bg-blue-600 text-white font-bold rounded-full inline-flex items-center justify-center text-[10px]">{idx + 1}</span>
                              </td>
                              <td className="p-2.5">
                                <strong className="block text-slate-900">{item.fuente}</strong>
                                <span className="text-[10px] text-slate-400 font-medium">{item.tipo || 'Informe'} ({item.fecha})</span>
                              </td>
                              <td className="p-2.5 text-slate-700 font-medium italic">"{item.fragmento}"</td>
                              <td className="p-2.5 text-center whitespace-nowrap">
                                {item.nliResultado === 'REFUTA' ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-100 text-rose-800 font-bold rounded-full text-[9px]">
                                    <XCircle size={11} className="text-rose-600" /> REFUTA
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[9px]">
                                    <CheckCircle2 size={11} className="text-emerald-600" /> SUSTENTA
                                  </span>
                                )}
                              </td>
                              <td className="p-2.5 text-center whitespace-nowrap text-emerald-700 font-bold text-[10px]">
                                <CheckCircle2 size={12} className="inline mr-1" /> Sí, es coherente
                              </td>
                              <td className="p-2.5 text-center whitespace-nowrap">
                                <a href={item.url || '#'} target="_blank" rel="noreferrer" className="text-blue-600 font-bold hover:underline flex items-center justify-center gap-1 text-[10px]">
                                  {item.url?.replace('https://www.', '').substring(0, 20)}... <ExternalLink size={10} />
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Justificación del veredicto */}
                    <div className="lg:col-span-4 bg-blue-50/40 p-4 rounded-xl border border-blue-100 space-y-2">
                      <span className="text-[10px] font-extrabold text-blue-900 uppercase block">Justificación del veredicto humano</span>
                      <p className="text-[11px] text-slate-700 font-medium leading-relaxed whitespace-pre-line">
                        {justificacionVeredicto}
                      </p>
                    </div>

                  </div>
                </div>

                {/* 4. HISTORIAL DEL PROCESO (LÍNEA DE TIEMPO) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Historial del proceso
                  </h3>

                  <div className="flex items-center justify-between relative px-2">
                    {[
                      { pas: 1, title: 'Afirmación registrada', time: '27/05/2025 13:35', icon: Pencil },
                      { pas: 2, title: 'Clasificación confirmada', time: '27/05/2025 13:38', icon: CheckCircle2 },
                      { pas: 3, title: 'Evidencias incorporadas', time: '27/05/2025 13:46', icon: FilePlus },
                      { pas: 4, title: 'Contraste NLI realizado', time: '27/05/2025 13:58', icon: GitFork },
                      { pas: 5, title: 'Veredicto emitido', time: '27/05/2025 14:27', icon: GraduationCap },
                      { pas: 6, title: 'Verificación finalizada', time: '27/05/2025 14:32', icon: CheckCircle2 }
                    ].map((step, index) => {
                      const IconComp = step.icon;
                      const isLast = index === 5;

                      return (
                        <div key={index} className="flex flex-col items-center text-center z-10 space-y-1">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white font-bold ${
                            isLast ? 'bg-blue-600 ring-4 ring-blue-100' : 'bg-emerald-600'
                          }`}>
                            <IconComp size={14} />
                          </div>

                          <span className="text-[10px] font-bold text-slate-800 leading-tight max-w-[80px]">
                            {step.title}
                          </span>

                          <span className="text-[9px] text-slate-400 font-medium">
                            {step.time}
                          </span>
                        </div>
                      );
                    })}

                    {/* Línea horizontal del historial */}
                    <div className="absolute top-3.5 left-10 right-10 h-0.5 bg-emerald-600 -z-0"></div>
                  </div>
                </div>

                {/* NOTIFICACIÓN GUARDADO EN MONGODB */}
                <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-2 text-blue-900 shadow-2xs text-xs font-medium">
                  <Info size={16} className="text-blue-600 flex-shrink-0" />
                  <span>Esta verificación ha sido guardada en "Mis verificaciones" con estado: <strong className="text-emerald-700 font-extrabold">Completado</strong>.</span>
                </div>

              </div>

              {/* COLUMNA DERECHA ACCIONES Y PANELES (4 COLS) */}
              <div className="lg:col-span-4 space-y-5">
                
                {/* TARJETA 1: ¿QUÉ SIGNIFICA ESTE RESULTADO? */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-blue-700 border-b border-slate-100 pb-2">
                    <Info size={16} />
                    <h3 className="font-bold text-slate-900 text-xs">¿Qué significa este resultado?</h3>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    El veredicto humano es el resultado oficial de la verificación. La predicción automática del modelo es un apoyo basado en IA, pero la decisión final siempre corresponde al verificador.
                  </p>
                </div>

                {/* TARJETA 2: TRAZABILIDAD */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-amber-700 border-b border-slate-100 pb-2">
                    <ShieldCheck size={16} />
                    <h3 className="font-bold text-slate-900 text-xs">Trazabilidad</h3>
                  </div>

                  <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                    Este reporte guarda las evidencias, los resultados automáticos y la decisión humana para garantizar transparencia y permitir futuras revisiones.
                  </p>
                </div>

                {/* TARJETA 3: ACCIONES FINALES */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                  <h3 className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-2">
                    Acciones finales
                  </h3>

                  <div className="space-y-2">
                    <button 
                      type="button" 
                      onClick={() => {}} 
                      className="w-full py-2 px-3 border border-slate-200 hover:bg-slate-50 font-bold rounded-xl text-xs text-blue-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Eye size={15} /> Ver detalle completo
                    </button>

                    <button 
                      type="button" 
                      onClick={() => window.print()} 
                      className="w-full py-2 px-3 border border-slate-200 hover:bg-slate-50 font-bold rounded-xl text-xs text-blue-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Download size={15} /> Descargar reporte PDF
                    </button>

                    <button 
                      type="button" 
                      onClick={() => window.print()} 
                      className="w-full py-2 px-3 border border-slate-200 hover:bg-slate-50 font-bold rounded-xl text-xs text-blue-700 flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Printer size={15} /> Imprimir
                    </button>

                    <button 
                      type="button" 
                      onClick={() => navigate('/mis-verificaciones')} 
                      className="w-full py-2.5 bg-[#055be3] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-2xs cursor-pointer transition-all active:scale-98"
                    >
                      Finalizar verificación
                    </button>
                  </div>
                </div>

                {/* INICIAR NUEVA VERIFICACIÓN */}
                <button 
                  type="button" 
                  onClick={() => {
                    setVerifId(null);
                    setCurrentStep(1);
                    setAfirmacionTexto('');
                    setAnalisisRealizado(false);
                    navigate('/nueva-verificacion');
                  }} 
                  className="w-full py-3 border border-blue-600 text-blue-700 hover:bg-blue-50 font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
                >
                  <CheckCircle2 size={16} /> Iniciar nueva verificación
                </button>

              </div>

            </div>

            {/* DOCUMENTO REPORTE OFICIAL - CON LOGO PNG Y FORMATO INSTITUCIONAL */}
            <div id="seccion-reporte-oficial" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl space-y-4 text-slate-900 text-[11px] leading-snug">
              
              {/* CABECERA CON LOGO EN IMAGEN Y QR */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                <div className="flex items-center gap-3">
                  {/* LOGO EN IMAGEN PNG / SVG */}
                  <img 
                    src="/logo.png" 
                    alt="Logo AulaCheck EC" 
                    className="w-10 h-10 object-contain" 
                    onError={(e) => {
                      // Fallback por si la imagen no carga en desarrollo
                      e.target.onerror = null; 
                      e.target.style.display = 'none';
                    }}
                  />
                  
                  {/* Icono de respaldo si no hay imagen PNG cargada */}
                  <div className="p-2 bg-slate-900 text-white rounded-xl flex-shrink-0">
                    <ShieldCheck size={28} />
                  </div>

                  <div>
                    <h1 className="text-xl font-black tracking-tight text-slate-900 uppercase leading-none">AulaCheck EC</h1>
                    <p className="text-[10px] text-slate-500 font-bold mt-1">Reporte de verificación de afirmación</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border border-slate-200 p-1.5 rounded-xl bg-slate-50">
                  <QrCode size={36} className="text-slate-900" />
                </div>
              </div>

              {/* TABLA SUPERIOR DE METADATOS */}
              <div className="bg-white p-3 rounded-xl border border-slate-300 grid grid-cols-2 gap-y-1.5 text-[10px] font-medium">
                <div><span className="text-slate-500 font-bold inline-block w-28">Código del caso:</span><strong className="text-slate-900">{codigoCasoDoc}</strong></div>
                <div><span className="text-slate-500 font-bold inline-block w-24">Estado:</span><strong className="text-slate-900">Completado</strong></div>
                
                <div><span className="text-slate-500 font-bold inline-block w-28">Estudiante:</span><strong className="text-slate-900">{usuarioCorreo}</strong></div>
                <div><span className="text-slate-500 font-bold inline-block w-24">Curso/Grupo:</span><strong className="text-slate-900">Ciencia de Datos – 8°</strong></div>
                
                <div><span className="text-slate-500 font-bold inline-block w-28">Fecha de inicio:</span><strong className="text-slate-900">27/05/2026 13:35</strong></div>
                <div><span className="text-slate-500 font-bold inline-block w-24">Fecha de cierre:</span><strong className="text-slate-900">{fechaCaso}</strong></div>
                
                <div className="col-span-2 border-t border-slate-100 pt-1 mt-0.5"><span className="text-slate-500 font-bold inline-block w-36">Fecha de generación del reporte:</span><strong className="text-slate-900">27/05/2026 14:36</strong></div>
              </div>

              {/* 1. AFIRMACIÓN VERIFICADA */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  1. Afirmación verificada
                </div>
                <div className="p-3 bg-white border border-slate-300 rounded-xl space-y-1">
                  <p className="text-[10px] text-slate-600"><strong>Tipo de entrada:</strong> {inputType === 'una_afirmacion' ? 'Frase concreta' : 'Texto completo'}</p>
                  <p className="text-[10px] text-slate-500 font-bold">Afirmación seleccionada:</p>
                  <p className="font-bold text-slate-900 text-xs italic">"{afirmacionTexto}"</p>
                </div>
              </div>

              {/* 2. CLASIFICACIÓN */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  2. Clasificación
                </div>
                <div className="p-3 bg-white border border-slate-300 rounded-xl space-y-1 text-[10px]">
                  <div className="grid grid-cols-2 gap-2">
                    <div><strong>Clasificación sugerida por el sistema:</strong> Numérica (Confianza: 91%)</div>
                    <div><strong>Clasificación confirmada por el estudiante:</strong> {clasificacionConfirmada}</div>
                  </div>
                  <div><strong>Justificación del cambio:</strong> {justificacionClasificacion || '—'}</div>
                </div>
              </div>

              {/* 3. EVIDENCIAS UTILIZADAS */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  3. Evidencias utilizadas para fundamentar el veredicto
                </div>
                <div className="border border-slate-300 rounded-xl overflow-hidden text-[10px] bg-white">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 font-bold border-b border-slate-300 text-slate-800">
                      <tr>
                        <th className="p-2 w-1/3">Fuente</th>
                        <th className="p-2">Fragmento relevante</th>
                        <th className="p-2 text-center w-24">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {evidencias.map((ev, i) => (
                        <tr key={i}>
                          <td className="p-2 font-bold text-slate-900">{ev.fuente}</td>
                          <td className="p-2 text-slate-700">"{ev.fragmento}"</td>
                          <td className="p-2 text-center text-slate-600 whitespace-nowrap">{ev.fecha}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  {/* Lista de fuentes originales */}
                  <div className="p-2.5 bg-slate-50 border-t border-slate-200 space-y-1 text-[9px]">
                    <strong className="text-slate-800 block">Fuentes originales:</strong>
                    {evidencias.map((ev, i) => (
                      <div key={i} className="text-slate-600">
                        • <strong>{ev.fuente}:</strong> <a href={ev.url || '#'} className="text-blue-600 underline">{ev.url}</a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. CONTRASTE NLI */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  4. Contraste NLI (Afirmación vs. Evidencias)
                </div>
                <div className="border border-slate-300 rounded-xl overflow-hidden text-[10px] bg-white">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 font-bold border-b border-slate-300 text-slate-800">
                      <tr>
                        <th className="p-2">Fuente</th>
                        <th className="p-2 text-center">Resultado NLI</th>
                        <th className="p-2 text-center">Confianza</th>
                        <th className="p-2 text-center">Coherencia según el estudiante</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {evidencias.map((ev, i) => (
                        <tr key={i}>
                          <td className="p-2 font-bold text-slate-900">{ev.fuente}</td>
                          <td className="p-2 text-center font-extrabold text-rose-600">{ev.nliResultado || (i === 0 ? 'REFUTA' : 'SUSTENTA')}</td>
                          <td className="p-2 text-center font-bold">{ev.nliPorcentaje || (i === 0 ? 92 : 81)} %</td>
                          <td className="p-2 text-center font-bold text-slate-800">Sí, es coherente</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-2 bg-slate-50 text-[9px] text-slate-500 font-medium italic border-t border-slate-200">
                    El resultado NLI representa la relación entre la afirmación y cada evidencia; no corresponde al veredicto final.
                  </div>
                </div>
              </div>

              {/* 5. PREDICCIÓN AUTOMÁTICA DE VERACIDAD */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  5. Predicción automática de veracidad (Verificar Noticia)
                </div>
                <div className="p-3 bg-white border border-slate-300 rounded-xl grid grid-cols-2 gap-2 text-[10px]">
                  <div>
                    <p><strong>Módulo:</strong> Verificar Noticia</p>
                    <p><strong>Modelo:</strong> RoBERTa</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs"><strong>Predicción automática:</strong> <span className="text-rose-600 font-black">FALSO</span></p>
                    <p><strong>Confianza del modelo:</strong> <strong className="text-slate-900">0.87 (87 %)</strong></p>
                  </div>
                  <div className="col-span-2 text-[9px] text-slate-400 border-t border-slate-100 pt-1">
                    La predicción automática es un apoyo para el análisis. El veredicto final corresponde al criterio humano.
                  </div>
                </div>
              </div>

              {/* 6. VEREDICTO HUMANO */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  6. Veredicto humano
                </div>
                <div className="border border-slate-300 rounded-xl overflow-hidden bg-white">
                  <div className="grid grid-cols-12 p-3 gap-3 items-center">
                    <div className="col-span-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-center space-y-1">
                      <span className="text-[9px] font-extrabold text-rose-800 uppercase block tracking-wider">VEREDICTO FINAL:</span>
                      <div className="text-xl font-black text-rose-600">{veredictoHumano.toUpperCase()}</div>
                    </div>

                    <div className="col-span-8 space-y-1 text-[10px]">
                      <strong className="text-slate-800 block">Justificación del veredicto:</strong>
                      <p className="text-slate-700 italic leading-relaxed">{justificacionVeredicto}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border-t border-slate-200 p-2 flex justify-around text-[10px] font-bold">
                    <span>Predicción automática: <strong className="text-rose-600">Falso</strong></span>
                    <span>Veredicto humano: <strong className="text-rose-600">Falso</strong></span>
                    <span>Coincidencia: <strong className="text-emerald-700">SÍ ✓</strong></span>
                  </div>
                </div>
              </div>

              {/* 7. TRAZABILIDAD DEL PROCESO */}
              <div className="space-y-1.5">
                <div className="bg-black text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded inline-block">
                  7. Trazabilidad del proceso
                </div>
                <div className="border border-slate-300 rounded-xl overflow-hidden text-[10px] bg-white">
                  <table className="w-full text-left">
                    <thead className="bg-slate-100 font-bold border-b border-slate-300 text-slate-800">
                      <tr>
                        <th className="p-2">Etapa</th>
                        <th className="p-2 text-right">Fecha y hora</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-[10px]">
                      <tr><td className="p-1.5 font-semibold">Afirmación registrada</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 13:35</td></tr>
                      <tr><td className="p-1.5 font-semibold">Clasificación confirmada</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 13:38</td></tr>
                      <tr><td className="p-1.5 font-semibold">Evidencias incorporadas</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 13:46</td></tr>
                      <tr><td className="p-1.5 font-semibold">Contraste NLI</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 13:58</td></tr>
                      <tr><td className="p-1.5 font-semibold">Predicción automática obtenida</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 14:12</td></tr>
                      <tr><td className="p-1.5 font-semibold">Veredicto humano emitido</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 14:27</td></tr>
                      <tr><td className="p-1.5 font-semibold">Verificación finalizada</td><td className="p-1.5 text-right font-medium text-slate-600">27/05/2026 14:32</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PIE DE PÁGINA */}
              <div className="pt-3 border-t border-slate-300 flex items-center justify-between text-[9px] text-slate-500">
                <p>Reporte generado por AulaCheck EC. Los resultados automáticos constituyen insumos de apoyo. El veredicto final corresponde al criterio humano registrado durante el proceso de verificación.</p>
                <span className="font-bold text-slate-800 whitespace-nowrap pl-4">Página 1 de 1</span>
              </div>

            </div>

          </div>
        )}

      </div>
    </MainLayout>
  );
}