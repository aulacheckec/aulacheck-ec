import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  BookOpen, 
  Info, 
  FileText, 
  Tag, 
  Search, 
  Scale, 
  UserCheck, 
  ClipboardCheck, 
  ChevronRight, 
  Rocket, 
  Sparkles,
  MessageSquare,
  Building2,
  FileSpreadsheet,
  Target,
  Layers,
  ShieldCheck,
  Calendar,
  Cpu,
  BarChart3,
  CheckCircle2,
  Bot,
  User,
  History
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function GuiaVerificacion() {
  const [selectedConcept, setSelectedConcept] = useState(null);

  // Datos para los 6 pasos guiados
  const pasosProceso = [
    {
      numero: 1,
      titulo: "Afirmación",
      descripcion: "Ingrese una afirmación o un texto completo. Si ingresa un texto completo, el sistema extraerá las afirmaciones verificables y las priorizará según su importancia.",
      icono: FileText,
      colorIcono: "text-blue-600 bg-blue-50 border-blue-100",
      colorNumero: "bg-blue-600 text-white"
    },
    {
      numero: 2,
      titulo: "Clasificación",
      descripcion: "Seleccione el tipo de afirmación. Esta clasificación define la ruta de análisis y los modelos que se utilizarán (numérica, científica, estadística, general, etc.).",
      icono: Tag,
      colorIcono: "text-emerald-600 bg-emerald-50 border-emerald-100",
      colorNumero: "bg-emerald-600 text-white"
    },
    {
      numero: 3,
      titulo: "Evidencias",
      descripcion: "Revise las fuentes recuperadas automáticamente o incorpore evidencias manuales. Evalúe su confiabilidad, actualidad, pertinencia, suficiencia y contexto. Revise siempre la fuente original.",
      icono: Search,
      colorIcono: "text-amber-600 bg-amber-50 border-amber-100",
      colorNumero: "bg-amber-500 text-white"
    },
    {
      numero: 4,
      titulo: "Contraste NLI",
      descripcion: "El sistema compara la afirmación con cada evidencia mediante NLI. Los resultados pueden ser: Sustenta, Refuta o No concluyente. Revise la confianza del modelo y valore la coherencia.",
      icono: Scale,
      colorIcono: "text-purple-600 bg-purple-50 border-purple-100",
      colorNumero: "bg-purple-600 text-white",
      notaImportante: "Importante: el resultado NLI establece la relación entre la evidencia y la afirmación, no determina si la afirmación es verdadera o falsa."
    },
    {
      numero: 5,
      titulo: "Veredicto",
      descripcion: "Considere los resultados del sistema y la calidad de las evidencias para emitir su veredicto humano y justificarlo. La predicción automática es solo un apoyo, no define el veredicto final.",
      icono: UserCheck,
      colorIcono: "text-indigo-600 bg-indigo-50 border-indigo-100",
      colorNumero: "bg-indigo-600 text-white"
    },
    {
      numero: 6,
      titulo: "Resultado",
      descripcion: "El sistema muestra su veredicto final, la comparación con la predicción automática y la trazabilidad del proceso. Puede consultar el detalle completo y generar el reporte PDF.",
      icono: ClipboardCheck,
      colorIcono: "text-teal-600 bg-teal-50 border-teal-100",
      colorNumero: "bg-teal-600 text-white"
    }
  ];

  // Datos para los Conceptos Clave (Panel Derecho)
  const conceptosClave = [
    {
      id: "afirmacion",
      titulo: "Afirmación verificable",
      descripcion: "Proposición concreta que puede ser contrastada con evidencias.",
      detalleExplicacion: "Una afirmación verificable contiene datos numéricos, hechos o declaraciones concretas que pueden comprobarse mediante fuentes objetivas en lugar de opiniones personales.",
      icono: MessageSquare,
      color: "text-emerald-600 bg-emerald-50"
    },
    {
      id: "fuente",
      titulo: "Fuente",
      descripcion: "Origen de la información (institución, medio, documento, base de datos, etc.).",
      detalleExplicacion: "Es la entidad o publicación primaria desde donde se extraen las evidencias que sirven para evaluar la veracidad de la afirmación.",
      icono: Building2,
      color: "text-blue-600 bg-blue-50"
    },
    {
      id: "evidencia",
      titulo: "Evidencia",
      descripcion: "Fragmento de información que respalda o refuta la afirmación y es extraído de una fuente.",
      detalleExplicacion: "Cita o dato textual verificado directamente en la fuente que sirve como premisa para el contraste lógico.",
      icono: FileSpreadsheet,
      color: "text-amber-600 bg-amber-50"
    },
    {
      id: "pertinencia",
      titulo: "Pertinencia",
      descripcion: "Grado en que la evidencia está relacionada directamente con la afirmación.",
      detalleExplicacion: "Mide si la prueba presentada abarca exactamente el mismo tema, contexto y variables descritos en la afirmación.",
      icono: Target,
      color: "text-emerald-600 bg-emerald-50"
    },
    {
      id: "suficiencia",
      titulo: "Suficiencia",
      descripcion: "Cantidad y profundidad de la evidencia para sustentar una decisión.",
      detalleExplicacion: "Determina si el conjunto de datos recolectados es suficiente para llegar a una conclusión sólida sin margen de ambigüedad.",
      icono: Layers,
      color: "text-purple-600 bg-purple-50"
    },
    {
      id: "confiabilidad",
      titulo: "Confiabilidad",
      descripcion: "Grado de credibilidad y rigor de la fuente.",
      detalleExplicacion: "Evalúa la reputación institucional, el rigor científico y la imparcialidad del origen de la información.",
      icono: ShieldCheck,
      color: "text-blue-600 bg-blue-50"
    },
    {
      id: "actualidad",
      titulo: "Actualidad",
      descripcion: "Qué tan reciente es la información de la fuente.",
      detalleExplicacion: "Verifica si los datos corresponden al marco temporal relevante de la afirmación o si han sido desactualizados por hallazgos recientes.",
      icono: Calendar,
      color: "text-amber-600 bg-amber-50"
    },
    {
      id: "nli",
      titulo: "NLI (Inferencia en Lenguaje Natural)",
      descripcion: "Técnica que determina la relación entre dos textos: Sustenta, Refuta o No concluyente.",
      detalleExplicacion: "Modelo computacional de lenguaje que evalúa la concordancia semántica y lógica entre una evidencia y la afirmación analizada.",
      icono: Cpu,
      color: "text-purple-600 bg-purple-50"
    },
    {
      id: "confianza",
      titulo: "Confianza del modelo",
      descripcion: "Probabilidad estimada por el modelo sobre su resultado NLI.",
      detalleExplicacion: "Score cuantitativo (porcentaje) que calcula la certeza del algoritmo al predecir la relación lógica.",
      icono: BarChart3,
      color: "text-blue-600 bg-blue-50"
    },
    {
      id: "coherencia",
      titulo: "Coherencia",
      descripcion: "Valoración del estudiante sobre qué tan coherente es la evidencia con la afirmación.",
      detalleExplicacion: "Juicio crítico del usuario para evaluar si la relación lógica estimada por el sistema tiene sentido conceptual en el contexto académico.",
      icono: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50"
    },
    {
      id: "prediccion",
      titulo: "Predicción automática",
      descripcion: "Resultado del módulo Verificar Noticia. Es un apoyo, no el veredicto final.",
      detalleExplicacion: "Sugerencia generada por algoritmos de asistencia que sirve de orientación preliminar.",
      icono: Bot,
      color: "text-amber-600 bg-amber-50"
    },
    {
      id: "veredicto",
      titulo: "Veredicto humano",
      descripcion: "Decisión final del estudiante basada en las evidencias y su análisis crítico.",
      detalleExplicacion: "Resolución definitiva emitida de forma consciente e individual por el usuario, respaldada por argumentos documentados.",
      icono: User,
      color: "text-indigo-600 bg-indigo-50"
    },
    {
      id: "trazabilidad",
      titulo: "Trazabilidad",
      descripcion: "Registro cronológico de todas las acciones y decisiones del proceso.",
      detalleExplicacion: "Historial completo e inalterable que permite a los docentes auditar el recorrido argumentativo y la selección de evidencias realizada por el alumno.",
      icono: History,
      color: "text-purple-600 bg-purple-50"
    }
  ];

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-6 text-slate-800 font-sans">
        
        {/* TÍTULO DE SECCIÓN Y SUBTÍTULO */}
        <div className="space-y-1 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2 text-slate-900">
            <BookOpen className="text-blue-600" size={26} />
            <h1 className="text-2xl font-black tracking-tight">Guía de verificación</h1>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Consulte las orientaciones para desarrollar cada etapa del proceso de verificación de afirmaciones.
          </p>
        </div>

        {/* CONTENEDOR GRID DE DOS COLUMNAS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUMNA IZQUIERDA Y CENTRAL: FLUJO EN 6 PASOS (8 COLUMNAS) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            
            {/* ALERTA NORMATIVA INICIAL */}
            <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3 text-blue-900 shadow-2xs">
              <div className="p-1 bg-blue-100/80 text-blue-700 rounded-lg flex-shrink-0">
                <Info size={16} />
              </div>
              <p className="text-[11px] font-semibold leading-relaxed">
                Siga los 6 pasos en orden. La calidad de sus evidencias y su criterio son esenciales para emitir un veredicto confiable.
              </p>
            </div>

            {/* LISTA VERTICAL DE PASOS */}
            <div className="space-y-3.5">
              {pasosProceso.map((paso) => {
                const IconoPaso = paso.icono;
                return (
                  <div 
                    key={paso.numero}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs hover:shadow-xs transition-all space-y-3 relative overflow-hidden"
                  >
                    <div className="flex items-start gap-3.5">
                      {/* NÚMERO DEL PASO */}
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs flex-shrink-0 shadow-2xs ${paso.colorNumero}`}>
                        {paso.numero}
                      </div>

                      {/* CONTENEDOR DE ÍCONO Y TEXTO */}
                      <div className="flex items-start gap-3 flex-1">
                        <div className={`p-2.5 rounded-xl border flex-shrink-0 ${paso.colorIcono}`}>
                          <IconoPaso size={20} />
                        </div>
                        <div className="space-y-1 pt-0.5">
                          <h3 className="text-sm font-bold text-slate-900 leading-tight">
                            {paso.titulo}
                          </h3>
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            {paso.descripcion}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* NOTA IMPORTANTE (PARA EL PASO 4 NLI) */}
                    {paso.notaImportante && (
                      <div className="ml-10.5 p-3 bg-purple-50/60 border border-purple-100 rounded-xl flex items-start gap-2 text-[11px] text-purple-900">
                        <Sparkles size={14} className="text-purple-600 flex-shrink-0 mt-0.5" />
                        <p className="leading-relaxed font-medium">
                          <strong className="font-bold">Importante:</strong> el resultado NLI establece la relación entre la evidencia y la afirmación, no determina si la afirmación es verdadera o falsa.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* BANNER AZUL INFERIOR - LLAMADO A LA ACCIÓN */}
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <div className="p-2.5 bg-white/10 rounded-xl flex-shrink-0 hidden sm:block">
                  <Rocket size={22} />
                </div>
                <div>
                  <h4 className="text-xs font-bold">¿Listo para empezar?</h4>
                  <p className="text-[11px] text-blue-100 font-medium">
                    Inicie una nueva verificación y aplique estos pasos.
                  </p>
                </div>
              </div>

              <Link
                to="/nueva-verificacion"
                className="w-full sm:w-auto px-4 py-2.5 bg-white hover:bg-blue-50 text-blue-700 font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-98 cursor-pointer"
              >
                <span>Ir a nueva verificación</span>
                <ChevronRight size={16} />
              </Link>
            </div>

          </div>

          {/* COLUMNA DERECHA: CONCEPTOS CLAVE (4 COLUMNAS EN LG / 5 EN XL) */}
          <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
            
            <div className="space-y-1 border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">Conceptos clave</h2>
              <p className="text-[11px] text-slate-500 font-medium">
                Seleccione un concepto para ver su explicación.
              </p>
            </div>

            {/* LISTA INTERACTIVA DE CONCEPTOS */}
            <div className="space-y-1.5 max-h-[720px] overflow-y-auto pr-1 custom-scrollbar">
              {conceptosClave.map((item) => {
                const IconoConcepto = item.icono;
                const isSelected = selectedConcept === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedConcept(isSelected ? null : item.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      isSelected 
                        ? 'bg-blue-50/50 border-blue-200 shadow-2xs' 
                        : 'bg-white hover:bg-slate-50/80 border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`p-1.5 rounded-lg flex-shrink-0 ${item.color}`}>
                          <IconoConcepto size={15} />
                        </div>
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {item.titulo}
                        </span>
                      </div>
                      <ChevronRight 
                        size={14} 
                        className={`text-slate-400 transition-transform duration-200 flex-shrink-0 ${
                          isSelected ? 'rotate-90 text-blue-600' : ''
                        }`} 
                      />
                    </div>

                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed pl-8">
                      {item.descripcion}
                    </p>

                    {/* DETALLE EXPANDIDO AL HACER CLIC */}
                    {isSelected && (
                      <div className="pl-8 pt-1 text-[11px] text-blue-900 bg-blue-100/40 p-2.5 rounded-lg border border-blue-100 animate-in fade-in leading-relaxed font-medium">
                        {item.detalleExplicacion}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </div>
    </MainLayout>
  );
}