import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  BookOpen, 
  HelpCircle, 
  CheckCircle2, 
  Search, 
  FileCheck2, 
  BrainCircuit, 
  Sparkles, 
  ChevronDown, 
  ExternalLink,
  ShieldAlert,
  GraduationCap
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function GuiaVerificacion() {
  const [activeAccordion, setActiveAccordion] = useState(null);

  const toggleAccordion = (index) => {
    setActiveAccordion(activeAccordion === index ? null : index);
  };

  const pasosProceso = [
    {
      paso: "Paso 1",
      titulo: "Ingreso y Extracción de Afirmaciones",
      icono: Search,
      descripcion: "Permite ingresar un texto, enlace o documento. El sistema identifica las afirmaciones factibles de ser verificadas."
    },
    {
      paso: "Paso 2",
      titulo: "Clasificación de la Afirmación",
      icono: BookOpen,
      descripcion: "Determina la naturaleza de la afirmación (estadística, histórica, científica o de hecho) para guiarse en la selección de fuentes."
    },
    {
      paso: "Paso 3",
      titulo: "Selección de Evidencias",
      icono: FileCheck2,
      descripcion: "El usuario aporta o selecciona las evidencias de contraste desde el repositorio institucional o fuentes primarias."
    },
    {
      paso: "Paso 4",
      titulo: "Análisis NLI (Inferencia del Lenguaje Natural)",
      icono: BrainCircuit,
      descripcion: "El modelo NLP analiza la relación lógica entre la afirmación y las evidencias (Sustenta, Contradice o Neutral)."
    },
    {
      paso: "Paso 5",
      titulo: "Emisión de Veredicto",
      icono: CheckCircle2,
      descripcion: "El usuario o docente emite la calificación final fundada (Cierto, Falso, Engañoso o Insuficiente)."
    },
    {
      paso: "Paso 6",
      titulo: "Exportación e Historial",
      icono: ExternalLink,
      descripcion: "Generación de reportes detallados y almacenamiento en la base de datos para consulta académica."
    }
  ];

  const faqs = [
    {
      pregunta: "¿Qué es la Inferencia del Lenguaje Natural (NLI)?",
      respuesta: "Es una tarea del procesamiento del lenguaje natural que evalúa si una premisa (evidencia) respalda, contradice o no tiene relación lógica con una hipótesis (afirmación)."
    },
    {
      pregunta: "¿Qué tipo de afirmaciones se pueden verificar en AulaCheck EC?",
      respuesta: "Se recomiendan afirmaciones objetivas y comprobables con datos, como cifras estadísticas, declaraciones oficiales, datos históricos o hallazgos científicos."
    },
    {
      pregunta: "¿Quién evalúa el veredicto final?",
      respuesta: "AulaCheck EC propone un análisis guiado con IA, pero el veredicto definitivo siempre lo establece el usuario con el acompañamiento docente."
    }
  ];

  return (
    <MainLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Banner de Encabezado */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-2xl">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 font-bold rounded-full text-xs border border-emerald-500/30 inline-flex items-center gap-1.5">
              <GraduationCap size={14} /> Metodología Académica
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">Guía de Verificación Guiada</h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Aprenda a evaluar afirmaciones textuales aplicando el motor de inferencia NLI y el modelo de juicio crítico para el entorno educativo de AulaCheck EC.
            </p>
            <div className="pt-2">
              <Link
                to="/nueva-verificacio"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs shadow-lg transition-all cursor-pointer"
              >
                <Sparkles size={16} /> Iniciar un caso práctico
              </Link>
            </div>
          </div>
          <div className="absolute right-6 bottom-0 opacity-10 text-white pointer-events-none hidden md:block">
            <BookOpen size={240} />
          </div>
        </div>

        {/* Flujo en 6 Pasos */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Pasos del Proceso de Verificación</h2>
            <span className="text-xs font-semibold text-slate-500">6 Etapas Guiadas</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pasosProceso.map((item, index) => {
              const IconoComponente = item.icono;
              return (
                <div key={index} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 hover:border-emerald-500/50 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-lg">
                      {item.paso}
                    </span>
                    <div className="p-2 bg-slate-100 text-slate-700 rounded-xl">
                      <IconoComponente size={18} />
                    </div>
                  </div>
                  <h3 className="text-xs font-bold text-slate-800">{item.titulo}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.descripcion}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sección Preguntas Frecuentes (FAQ Accordion) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <HelpCircle className="text-emerald-600" size={20} />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Conceptos y Preguntas Frecuentes</h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => (
              <div key={index} className="border border-slate-200 rounded-2xl overflow-hidden transition-all">
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full p-4 text-left font-bold text-xs text-slate-800 flex items-center justify-between bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span>{faq.pregunta}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-400 transition-transform duration-200 ${activeAccordion === index ? 'rotate-180 text-emerald-600' : ''}`}
                  />
                </button>
                {activeAccordion === index && (
                  <div className="p-4 bg-white text-xs text-slate-600 leading-relaxed border-t border-slate-100 animate-in fade-in duration-150">
                    {faq.respuesta}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}