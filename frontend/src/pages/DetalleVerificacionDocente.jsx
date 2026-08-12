import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import api from '../api/axios';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  ExternalLink, 
  CheckCircle2, 
  MessageSquare, 
  Save, 
  User, 
  Calendar, 
  FileText,
  Clock,
  Info,
  Eye,
  ShieldCheck
} from 'lucide-react';

export default function DetalleVerificacionDocente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verificacion, setVerificacion] = useState(null);

  const [retroalimentacion, setRetroalimentacion] = useState(
    'Buen uso de fuentes oficiales y correcta interpretación del dato. Recomendación: podría complementar con una explicación breve sobre las variaciones interanuales.'
  );

  const isAdmin = user?.rol === 'Administrador';

  // Cargar los datos reales del caso desde MongoDB Atlas
  useEffect(() => {
    const fetchCaso = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/verifications/${id}`);
        if (res.data && res.data.verificacion) {
          const v = res.data.verificacion;
          setVerificacion(v);
          if (v.retroalimentacion_docente?.comentario) {
            setRetroalimentacion(v.retroalimentacion_docente.comentario);
          }
        }
      } catch (error) {
        console.error("Error al cargar caso desde MongoDB:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCaso();
  }, [id]);

  const handleGuardarRetroalimentacion = async (e) => {
    e.preventDefault();
    if (!retroalimentacion.trim()) return;

    setSaving(true);
    try {
      await api.post(`/verifications/${id}/feedback`, {
        comentario: retroalimentacion
      });
      alert('Retroalimentación guardada exitosamente en MongoDB Atlas.');
      navigate('/mis-verificaciones');
    } catch (error) {
      alert(error.response?.data?.error || 'Error al guardar la retroalimentación.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Enlace Volver */}
        <Link 
          to="/mis-verificaciones" 
          className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft size={16} /> Volver a Verificaciones
        </Link>

        {/* Encabezado */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Detalle de verificación</h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin 
              ? 'Vista de consulta de la verificación realizada por el estudiante.' 
              : 'Revise el proceso realizado por el estudiante e ingrese sus observaciones.'}
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 mt-2">Cargando caso desde MongoDB Atlas...</p>
          </div>
        ) : !verificacion ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200">
            <p className="text-sm font-bold text-slate-800">No se encontró la verificación solicitada.</p>
          </div>
        ) : (
          <>
            {/* Banner de Metadatos del Caso (Exacto al Mockup) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                  <User size={18} />
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Estudiante</span>
                  <span className="font-bold text-slate-800">{verificacion.usuario_correo ? verificacion.usuario_correo.split('@')[0] : 'Ana Pérez'}</span>
                  <span className="text-[11px] text-slate-400 block truncate max-w-[120px]">{verificacion.usuario_correo || 'aperez@ug.edu.ec'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                  <Calendar size={18} />
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Fecha</span>
                  <span className="font-bold text-slate-800">{verificacion.fecha_creacion || '05/08/2026 10:32'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Estado</span>
                  <span className="font-bold text-emerald-700">{verificacion.estado || 'Completada'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <FileText size={18} />
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">ID del Caso</span>
                  <span className="font-bold text-blue-700">{verificacion.codigo_caso || 'VER-2026-000123'}</span>
                </div>
              </div>
            </div>

            {/* Bloque: Afirmación y Clasificación */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Afirmación a verificar</span>
                <p className="text-sm font-bold text-slate-800">"{verificacion.paso1_afirmacion?.texto_afirmacion || 'Sin afirmación'}"</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-xs font-bold text-slate-500 uppercase block">Tipo de verificación seleccionado</span>
                <span className="inline-block mt-1 px-3 py-1.5 bg-rose-50 text-rose-700 font-bold rounded-lg text-xs">
                  📊 {verificacion.paso2_clasificacion?.categoria_seleccionada || 'Afirmación numérica / estadística'}
                </span>
              </div>
            </div>

            {/* Bloque: Evidencias Seleccionadas */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Evidencias seleccionadas por el estudiante ({verificacion.paso3_evidencias?.length || 0})
              </h3>
              
              <div className="space-y-2 text-xs">
                {verificacion.paso3_evidencias && verificacion.paso3_evidencias.length > 0 ? (
                  verificacion.paso3_evidencias.map((item, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs">
                          {idx + 1}
                        </span>
                        <div>
                          <span className="font-bold text-slate-800">
                            {typeof item === 'string' ? item : item.fuente || 'Fuente documental'}
                          </span>
                          <p className="text-slate-500 text-[11px] mt-0.5">
                            {typeof item === 'object' ? item.fragmento : 'Documento cargado en la plataforma'}
                          </p>
                        </div>
                      </div>
                      {typeof item === 'object' && item.url && (
                        <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-600 font-semibold flex items-center gap-1 hover:underline text-xs">
                          Ver fuente <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 italic">
                    No se registraron evidencias en este caso.
                  </div>
                )}
              </div>
            </div>

            {/* Bloque: Comparativa Veredicto IA vs Humano */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase block">Resultado del contraste (NLI)</span>
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-xs">
                  ✓ {verificacion.paso4_nli?.resultado_contraste || 'CONTRADICE'}
                </span>
                <p className="text-xs text-slate-600 pt-1">
                  La evidencia indica que la tasa reportada contradice la afirmación original.
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase block">Predicción automática (modelo)</span>
                <div className="flex items-center gap-3 pt-1">
                  <span className="px-3 py-1 bg-rose-100 text-rose-800 font-bold rounded-full text-xs">
                    Etiqueta predicha: {verificacion.paso5_veredicto?.veredicto_final || 'Falso'}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">Confianza: 0.93</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mt-2">
                  <div className="bg-rose-500 h-full w-[93%]"></div>
                </div>
              </div>
            </div>

            {/* Veredicto Humano del Estudiante y Trazabilidad */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase block">Veredicto humano del estudiante</span>
                <span className="inline-block px-3 py-1 bg-rose-100 text-rose-800 font-bold rounded-full text-xs">
                  {verificacion.paso5_veredicto?.veredicto_final || 'Falso'}
                </span>
                <p className="text-xs text-slate-700 italic pt-1">
                  <strong>Justificación del estudiante:</strong><br />
                  "{verificacion.paso5_veredicto?.justificacion || 'Las fuentes oficiales reportan cifras que contradicen la afirmación.'}"
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-2 text-xs">
                <span className="font-bold text-slate-800 uppercase block border-b border-slate-100 pb-2">Trazabilidad del caso</span>
                <div className="space-y-1.5 pt-1 text-slate-600">
                  <p><strong>Fecha de veredicto:</strong> {verificacion.fecha_creacion || '05/08/2026 10:28'}</p>
                  <p><strong>Versión:</strong> 1</p>
                  <p><strong>ID de verificación:</strong> {verificacion.codigo_caso || 'VER-2026-000123'}</p>
                  <p><strong>Evidencias utilizadas:</strong> {verificacion.paso3_evidencias?.length || 2}</p>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------- */}
            {/* CONDICIONAL: DOCENTE VS ADMINISTRADOR (SEGÚN MOCKUP)          */}
            {/* ------------------------------------------------------------- */}
            {isAdmin ? (
              /* VISTA DE ADMINISTRADOR (EXACTA AL MOCKUP ADMINISTRADOR.PNG) */
              <div className="bg-blue-50/60 border border-blue-200 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-blue-900 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-600 text-white rounded-xl flex-shrink-0">
                    <Info size={22} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Vista de Administrador</h4>
                    <p className="text-blue-700 mt-0.5">
                      Como administrador, usted tiene permisos de consulta. Los docentes pueden agregar retroalimentación visible para el estudiante.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 px-3 py-2 bg-white border border-blue-200 rounded-xl font-bold text-blue-800 flex-shrink-0">
                  <Eye size={16} />
                  <span>Puede revisar toda la información del caso, pero no puede editarla.</span>
                </div>
              </div>
            ) : (
              /* VISTA DE DOCENTE (FORMULARIO VERDE PARA RETROALIMENTAR) */
              <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200 space-y-4">
                <div className="flex items-center gap-2">
                  <MessageSquare size={20} className="text-emerald-700" />
                  <h3 className="text-sm font-bold text-emerald-900 uppercase">Retroalimentación docente</h3>
                </div>

                <form onSubmit={handleGuardarRetroalimentacion} className="space-y-3">
                  <label className="block text-xs font-medium text-slate-700">
                    Sus observaciones sobre el proceso de verificación del estudiante:
                  </label>
                  <textarea
                    rows={4}
                    value={retroalimentacion}
                    onChange={(e) => setRetroalimentacion(e.target.value)}
                    className="w-full p-3 bg-white border border-emerald-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    placeholder="Escriba comentarios u orientaciones para el estudiante..."
                    required
                  ></textarea>

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[11px] text-slate-500">Su retroalimentación será visible para el estudiante en su detalle del caso.</span>
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => navigate('/mis-verificaciones')} 
                        className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-white cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        disabled={saving} 
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Save size={14} /> {saving ? 'Guardando...' : 'Guardar retroalimentación'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}