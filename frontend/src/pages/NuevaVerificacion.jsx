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
  ExternalLink, 
  Trash2, 
  Check, 
  X, 
  AlertTriangle,
  FileText,
  Printer,
  Download,
  MessageSquare,
  GraduationCap,
  QrCode,
  ShieldCheck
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
      fuente: 'INEC (informe estadístico)',
      tipo: 'Informe estadístico',
      fragmento: 'En 2024, el 18,3 % de los hogares declaró consumir agua embotellada de forma regular (ENEMDU).',
      fecha: '15/06/2025',
      origen: 'Manual',
      url: 'https://www.ecuadorencifras.gob.ec/enemdu-2024'
    },
    {
      id: 'ev_2',
      fuente: 'Ecuador Chequea (Verificación de hechos)',
      tipo: 'Verificación de hechos',
      fragmento: 'No existe ningún estudio oficial que respalde que el 60 % de los hogares ecuatorianos compra agua embotellada de forma regular.',
      fecha: '20/05/2025',
      origen: 'Automática',
      url: 'https://www.ecuadorchequea.com/agua-embotellada'
    }
  ]);

  // Formulario manual de evidencias
  const [nuevaFuente, setNuevaFuente] = useState('');
  const [nuevaUrl, setNuevaUrl] = useState('');
  const [nuevoFragmento, setNuevoFragmento] = useState('');

  // --- PASO 4 STATE ---
  const [coherenciaRespuestas, setCoherenciaRespuestas] = useState({
    ev_1: 'Sí, es coherente',
    ev_2: 'Sí, es coherente'
  });

  // --- PASO 5 STATE ---
  const [veredictoHumano, setVeredictoHumano] = useState('Falso');
  const [justificacionVeredicto, setJustificacionVeredicto] = useState(
    'El informe del INEC (2024) indica que solo el 18,3 % de los hogares consume agua embotellada de forma regular, cifra que contradice directamente la afirmación.'
  );

  // --- RETROALIMENTACIÓN DOCENTE STATE & METADATOS DEL REPORTE ---
  const [retroalimentacionDocente, setRetroalimentacionDocente] = useState(null);
  const [usuarioCorreo, setUsuarioCorreo] = useState('Bryan Asitimbay');
  const [fechaCaso, setFechaCaso] = useState('27/05/2026 13:35');
  const [codigoCasoDoc, setCodigoCasoDoc] = useState('VER-2026-000145');

  // Cargar borrador de MongoDB si viene un ID por parámetro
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
            setCodigoCasoDoc(v.codigo_caso || 'VER-2026-000145');
            setFechaCaso(v.fecha_creacion || '27/05/2026 13:35');
            setUsuarioCorreo(v.usuario_correo || 'Bryan Asitimbay');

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

  // Guardar avances en MongoDB Atlas
  const handleAvanzarPaso = async (siguientePaso) => {
    setLoading(true);
    try {
      if (currentStep === 1) {
        if (!verifId) {
          const res = await api.post('/verifications', { afirmacionTexto: afirmacionTexto });
          if (res.data && res.data.verification_id) {
            setVerifId(res.data.verification_id);
            setCodigoCasoDoc(res.data.codigo_caso || 'VER-2026-000145');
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

  // Agregar evidencia manual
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
      url: nuevaUrl || '#'
    };

    setEvidencias([...evidencias, nueva]);
    setNuevaFuente('');
    setNuevaUrl('');
    setNuevoFragmento('');
  };

  const pasosTitulos = [
    'Afirmación',
    'Clasificación',
    'Evidencias',
    'Contraste (NLI)',
    'Veredicto',
    'Resultado'
  ];

  return (
    <MainLayout>
      {/* ESTILOS DE IMPRESIÓN / PDF OFICIAL PARA AISLAR EL REPORTE INSTITUCIONAL */}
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

      <div className="space-y-6 max-w-6xl mx-auto">
        
        {/* STEPPER / BARRA DE PROGRESO SUPERIOR */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm no-print">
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
                        ? 'bg-emerald-600 text-white shadow-md' 
                        : isCurrent 
                          ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md' 
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {isCompleted ? <Check size={18} /> : stepNum}
                  </button>
                  <span className={`text-xs mt-2 font-semibold ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-emerald-700' : 'text-slate-400'}`}>
                    {titulo}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {isCompleted ? 'Completado' : isCurrent ? 'En curso' : 'Pendiente'}
                  </span>
                </div>
              );
            })}

            {/* Línea conectora */}
            <div className="absolute top-5 left-8 right-8 h-0.5 bg-slate-200 -z-0">
              <div 
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${((currentStep - 1) / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PASO 1: AFIRMACIÓN */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 1 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Paso 1: Afirmación</h2>
              <p className="text-xs text-slate-500 mt-1">Escribe una afirmación concreta que pueda contrastarse con evidencia o información verificable.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                {/* Selector Tipo de entrada */}
                <div className="flex gap-4">
                  <label className={`flex-1 p-3 border rounded-xl flex items-center gap-3 cursor-pointer transition-all ${inputType === 'una_afirmacion' ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="inputType" 
                      checked={inputType === 'una_afirmacion'} 
                      onChange={() => setInputType('una_afirmacion')} 
                      className="text-blue-600"
                    />
                    <span className="text-sm">Una afirmación</span>
                  </label>

                  <label className={`flex-1 p-3 border rounded-xl flex items-center gap-3 cursor-pointer transition-all ${inputType === 'un_texto_completo' ? 'border-blue-600 bg-blue-50/50 text-blue-900 font-semibold' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="inputType" 
                      checked={inputType === 'un_texto_completo'} 
                      onChange={() => setInputType('un_texto_completo')} 
                      className="text-blue-600"
                    />
                    <span className="text-sm">Un texto completo</span>
                  </label>
                </div>

                {/* Área de Texto */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Escribe la afirmación:</label>
                  <textarea
                    rows={4}
                    value={afirmacionTexto}
                    onChange={(e) => setAfirmacionTexto(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    placeholder="Pega o escribe la noticia o afirmación aquí..."
                  ></textarea>
                  <div className="flex justify-between items-center text-xs text-slate-400 mt-1">
                    <span>{afirmacionTexto.length} caracteres</span>
                    <button onClick={() => setAfirmacionTexto('')} className="text-rose-500 hover:underline cursor-pointer">Limpiar</button>
                  </div>
                </div>

                <button 
                  onClick={() => setAnalisisRealizado(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-2 text-sm shadow-md transition-all cursor-pointer"
                >
                  <Sparkles size={18} />
                  <span>Analizar afirmación</span>
                </button>

                {/* Resultado del Análisis */}
                {analisisRealizado && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Resultado del análisis</span>
                      <span className="px-2.5 py-0.5 bg-emerald-600 text-white font-bold rounded-full text-xs">Verificable</span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium">"{afirmacionTexto}"</p>
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span>Confianza del modelo: <strong>0.92 (92%)</strong></span>
                      <span className="text-emerald-700 font-semibold">✓ La afirmación es verificable. Puedes continuar al siguiente paso.</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Panel Lateral Pedagógico */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-3">
                <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                  <HelpCircle size={18} className="text-blue-600" />
                  <span>¿Qué hace el sistema en este paso?</span>
                </div>
                <ol className="space-y-2 list-decimal list-inside text-slate-600">
                  <li>Identifica si la entrada es una afirmación verificable.</li>
                  <li>Calcula un puntaje de verificabilidad (confianza).</li>
                  <li>Si es verificable, te permite continuar al siguiente paso.</li>
                  <li>Si no es verificable, puedes editar y analizar nuevamente.</li>
                </ol>
              </div>
            </div>

            {/* Navegación de Pasos */}
            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                onClick={() => handleAvanzarPaso(2)}
                disabled={!analisisRealizado || !afirmacionTexto.trim() || loading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-2 text-sm shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Guardando...' : 'Continuar al Paso 2: Clasificación'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 2: CLASIFICACIÓN */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 2 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Paso 2: Clasificación</h2>
              <p className="text-xs text-slate-500 mt-1">El sistema clasifica la afirmación para determinar la ruta de verificación más adecuada.</p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs font-semibold text-slate-500 uppercase">Afirmación seleccionada:</span>
              <p className="text-sm font-bold text-slate-800 mt-1">"{afirmacionTexto}"</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <span className="block text-xs font-bold text-slate-700 uppercase">Clasificación realizada por el sistema:</span>
                
                <div className="border border-slate-200 rounded-xl overflow-hidden text-sm">
                  <div className="bg-slate-50 p-3 border-b border-slate-200 font-semibold grid grid-cols-3 text-xs text-slate-500">
                    <span>Tipo de verificación</span>
                    <span>Resultado</span>
                    <span>Confianza del modelo</span>
                  </div>
                  <div className="p-3 border-b border-slate-100 grid grid-cols-3 items-center bg-blue-50/40 font-semibold text-blue-900">
                    <span>📊 Numérica</span>
                    <span className="text-emerald-600 font-bold">Sí</span>
                    <span>0,91 (91%)</span>
                  </div>
                  <div className="p-3 border-b border-slate-100 grid grid-cols-3 items-center text-slate-600">
                    <span>🧪 Científica</span>
                    <span>No</span>
                    <span>0,08 (8%)</span>
                  </div>
                  <div className="p-3 grid grid-cols-3 items-center text-slate-600">
                    <span>🔍 Veracidad general</span>
                    <span>No</span>
                    <span>0,17 (17%)</span>
                  </div>
                </div>

                {/* Pregunta de confirmación humana */}
                <div className="space-y-3 pt-2">
                  <label className="block text-xs font-bold text-slate-800">¿Consideras adecuada la clasificación sugerida?</label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input 
                        type="radio" 
                        name="confirmClasif" 
                        checked={clasificacionConfirmada === 'Numérica'} 
                        onChange={() => setClasificacionConfirmada('Numérica')} 
                      />
                      <span>Sí, confirmar clasificación sugerida (Numérica)</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input 
                        type="radio" 
                        name="confirmClasif" 
                        checked={clasificacionConfirmada !== 'Numérica'} 
                        onChange={() => setClasificacionConfirmada('Científica')} 
                      />
                      <span>No, seleccionar otra clasificación</span>
                    </label>
                  </div>
                </div>

                {clasificacionConfirmada !== 'Numérica' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">¿Por qué modificas la clasificación? (Opcional)</label>
                    <input
                      type="text"
                      value={justificacionClasificacion}
                      onChange={(e) => setJustificacionClasificacion(e.target.value)}
                      placeholder="Explica brevemente la razón de tu cambio..."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
                    />
                  </div>
                )}
              </div>

              {/* Ayuda Pedagógica */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-3 text-slate-600">
                <span className="font-bold text-slate-800 block">¿Qué significa cada tipo?</span>
                <div>
                  <strong className="text-blue-700 block">📊 Numérica</strong>
                  <span>Contiene cantidades, porcentajes o estadísticas que requieren contraste cuantitativo.</span>
                </div>
                <div>
                  <strong className="text-purple-700 block">🧪 Científica</strong>
                  <span>Requiere artículos especializados o estudios académicos para su comprobación.</span>
                </div>
                <div>
                  <strong className="text-emerald-700 block">🔍 Veracidad general</strong>
                  <span>Expresa un hecho verificable común que no corresponde a las rutas numéricas o científicas.</span>
                </div>
              </div>
            </div>

            {/* Navegación */}
            <div className="flex justify-between border-t border-slate-100 pt-4">
              <button 
                onClick={() => setCurrentStep(1)} 
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft size={16} /> Volver al Paso 1
              </button>
              <button
                onClick={() => handleAvanzarPaso(3)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-2 text-sm shadow-md transition-all cursor-pointer"
              >
                <span>{loading ? 'Guardando...' : 'Confirmar clasificación y continuar'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 3: EVIDENCIAS */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 3 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Paso 3: Evidencias</h2>
              <p className="text-xs text-slate-500 mt-1">Reúna y registre las evidencias que utilizará para contrastar la afirmación seleccionada.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Columna A: Búsqueda Automática */}
              <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 space-y-3">
                <span className="text-xs font-bold text-blue-900 uppercase">A. Buscar automáticamente (FactCheckToolEC / API)</span>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                  <input
                    type="text"
                    defaultValue={afirmacionTexto}
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                  />
                </div>
                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer">
                  <Search size={14} /> Buscar verificaciones
                </button>
              </div>

              {/* Columna B: Registro Manual */}
              <form onSubmit={handleAgregarEvidencia} className="p-4 border border-slate-200 rounded-xl bg-white space-y-3">
                <span className="text-xs font-bold text-slate-800 uppercase">B. Registrar evidencia manualmente</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Fuente (ej. INEC, Banco Mundial)"
                    value={nuevaFuente}
                    onChange={(e) => setNuevaFuente(e.target.value)}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                    required
                  />
                  <input
                    type="url"
                    placeholder="URL de la fuente"
                    value={nuevaUrl}
                    onChange={(e) => setNuevaUrl(e.target.value)}
                    className="p-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Fragmento o dato relevante utilizado..."
                  value={nuevoFragmento}
                  onChange={(e) => setNuevoFragmento(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg text-xs"
                  required
                ></textarea>
                <button type="submit" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2 rounded-xl text-xs cursor-pointer flex items-center justify-center gap-2">
                  <FilePlus size={14} /> Guardar evidencia
                </button>
              </form>
            </div>

            {/* Tabla de Evidencias Incorporadas */}
            <div>
              <span className="block text-xs font-bold text-slate-800 uppercase mb-3">Evidencias incorporadas para este caso ({evidencias.length})</span>
              <div className="border border-slate-200 rounded-xl overflow-hidden text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs text-slate-500 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Fuente</th>
                      <th className="p-3">Fragmento relevante</th>
                      <th className="p-3">Fecha</th>
                      <th className="p-3">Origen</th>
                      <th className="p-3 text-center">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {evidencias.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-800">{item.fuente}</td>
                        <td className="p-3 max-w-md text-slate-600">"{item.fragmento}"</td>
                        <td className="p-3 text-slate-400">{item.fecha}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${item.origen === 'Automática' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                            {item.origen}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          <button 
                            onClick={() => setEvidencias(evidencias.filter(e => e.id !== item.id))} 
                            className="text-rose-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Navegación */}
            <div className="flex justify-between border-t border-slate-100 pt-4">
              <button 
                onClick={() => setCurrentStep(2)} 
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft size={16} /> Volver al Paso 2
              </button>
              <button
                onClick={() => handleAvanzarPaso(4)}
                disabled={evidencias.length === 0 || loading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-2 text-sm shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Guardando...' : 'Continuar al Paso 4: Contraste (NLI)'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 4: CONTRASTE NLI */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 4 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Paso 4: Contraste (NLI)</h2>
              <p className="text-xs text-slate-500 mt-1">El sistema analizará la relación entre la afirmación y cada evidencia incorporada mediante Inferencia de Lenguaje Natural.</p>
            </div>

            <div className="space-y-4">
              {evidencias.map((ev, idx) => (
                <div key={ev.id} className="p-4 border border-slate-200 rounded-xl space-y-3 bg-slate-50/30">
                  <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                    <span className="font-bold text-blue-900">Evidencia #{idx + 1}: {ev.fuente}</span>
                    <span className="px-2.5 py-0.5 bg-rose-100 text-rose-700 font-bold rounded-full">
                      Resultado del modelo NLI: {idx === 0 ? 'REFUTA (92%)' : 'SUSTENTA (81%)'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 italic">"{ev.fragmento}"</p>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-800">¿El resultado del modelo es coherente con el contenido de la evidencia?</label>
                    <div className="flex gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="radio" 
                          name={`coherencia_${ev.id}`} 
                          checked={coherenciaRespuestas[ev.id] === 'Sí, es coherente'}
                          onChange={() => setCoherenciaRespuestas({ ...coherenciaRespuestas, [ev.id]: 'Sí, es coherente' })} 
                        />
                        <span>Sí, es coherente</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="radio" 
                          name={`coherencia_${ev.id}`} 
                          checked={coherenciaRespuestas[ev.id] === 'No, no es coherente'}
                          onChange={() => setCoherenciaRespuestas({ ...coherenciaRespuestas, [ev.id]: 'No, no es coherente' })} 
                        />
                        <span>No, no es coherente</span>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Navegación */}
            <div className="flex justify-between border-t border-slate-100 pt-4">
              <button 
                onClick={() => setCurrentStep(3)} 
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft size={16} /> Volver al Paso 3
              </button>
              <button
                onClick={() => handleAvanzarPaso(5)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-2 text-sm shadow-md transition-all cursor-pointer"
              >
                <span>{loading ? 'Guardando...' : 'Continuar al Paso 5: Veredicto'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 5: VEREDICTO */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 5 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Paso 5: Veredicto</h2>
              <p className="text-xs text-slate-500 mt-1">Revise los resultados automáticos del modelo de veracidad y emita su veredicto final sobre la afirmación.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Predicción automática */}
              <div className="p-4 border border-rose-200 bg-rose-50/40 rounded-xl space-y-2 text-center">
                <span className="text-xs font-bold text-rose-800 uppercase">Predicción automática del modelo (RoBERTa)</span>
                <div className="text-3xl font-extrabold text-rose-600">✕ FALSO</div>
                <p className="text-xs text-slate-600">Confianza del modelo: <strong>0.87 (87%)</strong></p>
                <p className="text-[11px] text-slate-500">La predicción automática es un apoyo. El veredicto final corresponde al criterio humano.</p>
              </div>

              {/* Selección de veredicto humano */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-800 uppercase">Emita su veredicto final (Criterio humano) *</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['Cierto', 'Falso', 'Alterado', 'Engañoso', 'Impreciso', 'Sátira', 'Inverificable'].map((option) => (
                    <label 
                      key={option} 
                      className={`p-2.5 border rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
                        veredictoHumano === option ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="veredictoHumano" 
                        checked={veredictoHumano === option} 
                        onChange={() => setVeredictoHumano(option)} 
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Justificación obligatoria */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase mb-1">Justifique su veredicto *</label>
              <textarea
                rows={3}
                value={justificacionVeredicto}
                onChange={(e) => setJustificacionVeredicto(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
                placeholder="Explique por qué, con base en las evidencias y resultados, este es el veredicto correcto..."
                required
              ></textarea>
              <span className="text-[11px] text-slate-400 float-right mt-1">{justificacionVeredicto.length}/1000 caracteres</span>
            </div>

            {/* Navegación */}
            <div className="flex justify-between border-t border-slate-100 pt-4">
              <button 
                onClick={() => setCurrentStep(4)} 
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
              >
                <ArrowLeft size={16} /> Volver al Paso 4
              </button>
              <button
                onClick={() => handleAvanzarPaso(6)}
                disabled={!justificacionVeredicto || loading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-2 text-sm shadow-md transition-all cursor-pointer"
              >
                <span>{loading ? 'Finalizando...' : 'Confirmar veredicto y finalizar'}</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* PASO 6: RESULTADO FINAL (IMPRESIÓN / DESCARGA OFICIAL SEGÚN MOCKUP) */}
        {/* ------------------------------------------------------------- */}
        {currentStep === 6 && (
          <div className="space-y-6">
            
            {/* BOTONES SUPERIORES DE ACCIÓN */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between no-print">
              <div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-xs">Paso 6: Completado</span>
                <h2 className="text-xl font-bold text-slate-900 mt-1">Resultado de la Verificación</h2>
                <p className="text-xs text-slate-500">Resumen final del proceso y trazabilidad completa.</p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()} 
                  className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer shadow-xs"
                >
                  <Printer size={15} /> Imprimir
                </button>
                <button 
                  onClick={() => window.print()} 
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Download size={15} /> Descargar PDF
                </button>
              </div>
            </div>

            {/* TARJETA INTERACTIVA DE PANTALLA */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6 no-print">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-xs font-bold text-slate-500 uppercase">Afirmación verificada</span>
                  <p className="text-sm font-bold text-slate-800 mt-1">"{afirmacionTexto}"</p>
                  <span className="inline-block mt-2 px-2 py-0.5 bg-blue-100 text-blue-800 font-bold rounded text-[11px]">
                    Caso ID: {codigoCasoDoc}
                  </span>
                </div>

                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-center">
                  <span className="text-xs font-bold text-rose-700 uppercase">Predicción del modelo</span>
                  <p className="text-2xl font-extrabold text-rose-600 mt-1">✕ FALSO</p>
                  <span className="text-xs text-slate-500">Confianza: 87% (RoBERTa)</span>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <span className="text-xs font-bold text-emerald-800 uppercase">Veredicto humano final</span>
                  <p className="text-2xl font-extrabold text-emerald-700 mt-1">✕ {veredictoHumano.toUpperCase()}</p>
                  <span className="text-xs text-emerald-800 font-medium">Coincide con la predicción: SÍ ✓</span>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <span className="text-xs font-bold text-slate-800 uppercase">Justificación del veredicto humano:</span>
                <p className="text-xs text-slate-700 leading-relaxed">{justificacionVeredicto}</p>
              </div>

              {retroalimentacionDocente && retroalimentacionDocente.comentario ? (
                <div className="p-5 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2 text-left animate-in fade-in">
                  <div className="flex items-center gap-2 border-b border-purple-100 pb-2">
                    <GraduationCap className="text-purple-700" size={20} />
                    <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Retroalimentación y Observaciones del Docente
                    </span>
                  </div>
                  <p className="text-xs text-purple-950 font-medium leading-relaxed pt-1">
                    "{retroalimentacionDocente.comentario}"
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-purple-700 pt-2 border-t border-purple-100/60">
                    <span><strong>Docente:</strong> {retroalimentacionDocente.docente_nombre || retroalimentacionDocente.docente_correo}</span>
                    <span><strong>Fecha:</strong> {retroalimentacionDocente.fecha}</span>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-amber-50/60 border border-amber-200/80 rounded-2xl text-xs text-amber-800 text-left flex items-center gap-2">
                  <MessageSquare size={16} className="text-amber-600 flex-shrink-0" />
                  <span>Este caso aún no ha recibido observaciones por parte del docente asignado.</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button 
                  onClick={() => navigate('/mis-verificaciones')} 
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-6 rounded-xl text-sm shadow-md transition-all cursor-pointer"
                >
                  Volver a mis verificaciones
                </button>
              </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* DOCUMENTO OFICIAL INSTITUCIONAL (FORMATO MOCKUP DE TESIS) */}
            {/* ------------------------------------------------------------- */}
            <div id="seccion-reporte-oficial" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl space-y-5 text-slate-900 text-xs">
              
              {/* CABECERA DEL REPORTE CON LOGO Y VALIDACIÓN QR */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-900 text-white rounded-xl">
                    <ShieldCheck size={26} />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-slate-900 uppercase">AulaCheck EC</h1>
                    <p className="text-[10px] text-slate-500 font-semibold">Reporte de verificación de afirmaciones</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 border border-slate-200 p-2 rounded-xl bg-slate-50">
                  <div className="text-right text-[9px] text-slate-500 font-bold leading-tight">
                    <span>SELLO DIGITAL</span><br />
                    <span className="text-slate-900 font-extrabold">{codigoCasoDoc}</span>
                  </div>
                  <QrCode size={32} className="text-slate-900" />
                </div>
              </div>

              {/* TABLA DE METADATOS Y TRACEABILIDAD */}
              <div className="grid grid-cols-4 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[10px]">
                <div><span className="text-slate-500 font-semibold block">Código del caso:</span><span className="font-extrabold text-slate-900">{codigoCasoDoc}</span></div>
                <div><span className="text-slate-500 font-semibold block">Estado:</span><span className="font-extrabold text-emerald-700">Completado</span></div>
                <div><span className="text-slate-500 font-semibold block">Estudiante:</span><span className="font-extrabold text-slate-900">{usuarioCorreo}</span></div>
                <div><span className="text-slate-500 font-semibold block">Fecha cierre:</span><span className="font-extrabold text-slate-900">{fechaCaso}</span></div>
              </div>

              {/* 1. AFIRMACIÓN VERIFICADA */}
              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider">1. Afirmación verificada</h3>
                <p className="text-[10px] text-slate-600"><strong>Tipo de entrada:</strong> {inputType === 'una_afirmacion' ? 'Texto completo' : 'Frase concreta'}</p>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-bold text-slate-900 text-xs">
                  "{afirmacionTexto}"
                </div>
              </div>

              {/* 2. CLASIFICACIÓN */}
              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider">2. Clasificación</h3>
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-50/50 p-2 border border-slate-200 rounded-lg">
                  <p><strong>Sugerida por el sistema:</strong> Numérica (Confianza: 91%)</p>
                  <p><strong>Confirmada por el estudiante:</strong> {clasificacionConfirmada}</p>
                </div>
              </div>

              {/* 3. EVIDENCIAS UTILIZADAS */}
              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider">3. Evidencias utilizadas para fundamentar el veredicto</h3>
                <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden text-[10px]">
                  <thead className="bg-slate-100 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2">Fuente</th>
                      <th className="p-2">Fragmento relevante</th>
                      <th className="p-2 text-center">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {evidencias.map((ev, i) => (
                      <tr key={i}>
                        <td className="p-2 font-bold">{ev.fuente}</td>
                        <td className="p-2 text-slate-700">"{ev.fragmento}"</td>
                        <td className="p-2 text-center text-slate-500">{ev.fecha}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 4. CONTRASTE NLI */}
              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 uppercase text-[10px] tracking-wider">4. Contraste NLI (Afirmación vs. Evidencias)</h3>
                <table className="w-full text-left border border-slate-200 rounded-lg overflow-hidden text-[10px]">
                  <thead className="bg-slate-100 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-2">Fuente</th>
                      <th className="p-2 text-center">Resultado NLI</th>
                      <th className="p-2 text-center">Confianza</th>
                      <th className="p-2 text-center">Coherencia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {evidencias.map((ev, i) => (
                      <tr key={i}>
                        <td className="p-2 font-bold">{ev.fuente}</td>
                        <td className="p-2 text-center font-bold text-rose-600">{i === 0 ? 'REFUTA' : 'SUSTENTA'}</td>
                        <td className="p-2 text-center">{i === 0 ? '92 %' : '81 %'}</td>
                        <td className="p-2 text-center font-bold text-emerald-700">Sí, es coherente</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 5 Y 6. PREDICCIÓN Y VEREDICTO HUMANO */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-0.5">
                  <h3 className="font-extrabold text-slate-900 uppercase text-[9px]">5. Predicción automática de veracidad</h3>
                  <div className="text-lg font-extrabold text-rose-600">✕ FALSO</div>
                  <p className="text-[9px] text-slate-500">Modelo: RoBERTa | Confianza: 87%</p>
                </div>

                <div className="p-2.5 bg-emerald-50/60 border border-emerald-200 rounded-lg space-y-0.5">
                  <h3 className="font-extrabold text-emerald-900 uppercase text-[9px]">6. Veredicto humano final</h3>
                  <div className="text-lg font-extrabold text-emerald-700">✕ {veredictoHumano.toUpperCase()}</div>
                  <p className="text-[9px] text-slate-700 italic">"{justificacionVeredicto}"</p>
                </div>
              </div>

              {/* RETROALIMENTACIÓN DEL DOCENTE (SI EXISTE) */}
              {retroalimentacionDocente && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg space-y-1">
                  <h3 className="font-extrabold text-purple-900 uppercase text-[9px] flex items-center gap-1">
                    <GraduationCap size={12} /> Retroalimentación y Observaciones del Docente
                  </h3>
                  <p className="text-[10px] text-purple-950 font-semibold">"{retroalimentacionDocente.comentario}"</p>
                </div>
              )}

              {/* PIE DE PÁGINA */}
              <div className="pt-2 text-center text-[9px] text-slate-400 border-t border-slate-200">
                Reporte generado por AulaCheck EC. Los resultados automáticos constituyen insumos de apoyo. El veredicto final corresponde al criterio humano registrado durante el proceso.
              </div>

            </div>

          </div>
        )}

      </div>
    </MainLayout>
  );
}