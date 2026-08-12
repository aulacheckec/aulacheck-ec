import React, { useState, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  Database, 
  Search, 
  Filter, 
  ExternalLink, 
  FileText, 
  CheckCircle2, 
  Tag, 
  PlusCircle, 
  BookOpen, 
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

export default function RepositorioEvidencias() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoriaFilter, setCategoriaFilter] = useState('Todas');

  // Datos base de evidencias registradas
  const evidencias = [
    {
      id: 'EVD-001',
      titulo: 'Boletín Técnico de Empleo e Ingresos - INEC 2024',
      fuente: 'Instituto Nacional de Estadística y Censos (INEC)',
      categoria: 'Estadística Oficial',
      url: 'https://www.ecuadorencifras.gob.ec',
      confiabilidad: 'Alta (Oficial)',
      fechaIngreso: '15/06/2026'
    },
    {
      id: 'EVD-002',
      titulo: 'Informe de Salud Pública y Vacunación VPH',
      fuente: 'Ministerio de Salud Pública del Ecuador',
      categoria: 'Salud / Científico',
      url: 'https://www.salud.gob.ec',
      confiabilidad: 'Alta (Oficial)',
      fechaIngreso: '20/06/2026'
    },
    {
      id: 'EVD-003',
      titulo: 'Anuario Estadístico de Educación Superior',
      fuente: 'SENESCYT / Universidad de Guayaquil',
      categoria: 'Educación',
      url: 'https://www.senescyt.gob.ec',
      confiabilidad: 'Alta (Oficial)',
      fechaIngreso: '02/07/2026'
    }
  ];

  const filteredEvidencias = useMemo(() => {
    return evidencias.filter((e) => {
      const matchSearch = 
        e.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.fuente.toLowerCase().includes(searchTerm.toLowerCase());

      const matchCat = categoriaFilter === 'Todas' || e.categoria === categoriaFilter;

      return matchSearch && matchCat;
    });
  }, [searchTerm, categoriaFilter]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Repositorio de evidencias</h1>
            <p className="text-sm text-slate-500 mt-1">Consulte los documentos primarios y fuentes verificadas indexadas en la plataforma.</p>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md text-xs transition-all w-max cursor-pointer">
            <PlusCircle size={16} /> Registrar nueva evidencia
          </button>
        </div>

        {/* Métricas del Repositorio */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Evidencias indexadas</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{evidencias.length}</p>
            </div>
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl"><Database size={22} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Fuentes oficiales</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">3</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><ShieldCheck size={22} /></div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">Categorías de estudio</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">3</p>
            </div>
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><BookOpen size={22} /></div>
          </div>
        </div>

        {/* Controles de Búsqueda y Filtro */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Buscar documento o fuente</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  type="text"
                  placeholder="Título de la evidencia o institución..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Categoría</label>
              <select
                value={categoriaFilter}
                onChange={(e) => setCategoriaFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white"
              >
                <option value="Todas">Todas las categorías</option>
                <option value="Estadística Oficial">Estadística Oficial</option>
                <option value="Salud / Científico">Salud / Científico</option>
                <option value="Educación">Educación</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => { setSearchTerm(''); setCategoriaFilter('Todas'); }}
                className="w-full py-2 px-4 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 flex items-center justify-center gap-2 text-xs transition-all cursor-pointer"
              >
                <RotateCcw size={14} /> Limpiar
              </button>
            </div>
          </div>
        </div>

        {/* Lista de Evidencias */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-4">Código</th>
                  <th className="p-4">Título del documento</th>
                  <th className="p-4">Fuente emisora</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Confiabilidad</th>
                  <th className="p-4 text-center">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvidencias.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50 transition-all">
                    <td className="p-4 font-bold text-slate-900">{e.id}</td>
                    <td className="p-4 font-bold text-slate-800">{e.titulo}</td>
                    <td className="p-4 text-slate-600 font-medium">{e.fuente}</td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold rounded-full text-[11px]">
                        {e.categoria}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-bold rounded-full text-[11px] inline-flex items-center gap-1">
                        <CheckCircle2 size={12} /> {e.confiabilidad}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <a
                        href={e.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer"
                      >
                        Ver fuente <ExternalLink size={12} />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}