import { useState, useMemo } from 'react'
import { Search, ChevronDown, X, FileText, Image as ImageIcon, HelpCircle, BookOpen, FileBadge, GraduationCap, ClipboardList, CalendarCheck, Landmark, ChevronRight } from 'lucide-react'
import Sidebar from '../components/Sidebar'

const FAQS = [
  {
    id: 1,
    categoria: 'Titulación',
    icono: GraduationCap,
    pregunta: '¿Qué necesito para titularme?',
    respuesta: 'Revisa los requisitos visuales del reglamento de grados y títulos. Debes haber completado el plan de estudios, realizado las prácticas profesionales y aprobado las 4 fases del trámite de tesis (Plan de Tesis, Desarrollo, Dictamen y Sustentación).',
    imagenes: [
      { src: '/faq/assets/images/imagen.jpeg', titulo: 'Documentos' },
      { src: '/faq/assets/images/imagen.jpeg', titulo: 'Proceso' },
    ],
    documentos: [
      { nombre: 'Ver Reglamento', url: '/faq/assets/docs/doc1.pdf', tipo: 'pdf' },
      { nombre: 'Guía de Trámite', url: '/faq/assets/docs/doc2.pdf', tipo: 'pdf' },
    ],
  },
  {
    id: 2,
    categoria: 'Fases de Tesis',
    icono: ClipboardList,
    pregunta: '¿Cómo funciona el trámite de tesis por fases?',
    respuesta: 'El trámite se divide en 4 fases: Fase I (Plan de Tesis), Fase II (Desarrollo), Fase III (Dictamen) y Fase IV (Sustentación). Cada fase tiene pasos supervisados por áreas responsables. Puedes seguirlos desde tu panel de estudiante en la plataforma UNIVERSE.',
    imagenes: [],
    documentos: [
      { nombre: 'Ver Reglamento', url: '/faq/assets/docs/doc1.pdf', tipo: 'pdf' },
    ],
  },
  {
    id: 3,
    categoria: 'Documentación',
    icono: FileBadge,
    pregunta: '¿Qué documentos necesito presentar?',
    respuesta: 'Los documentos requeridos se detallan en la galería. Incluyen DNI, constancias de estudios, certificados, plan de tesis firmado y formatos oficiales de la universidad. Revisa cada fase en tu plataforma para conocer los requisitos específicos.',
    imagenes: [
      { src: '/faq/assets/images/imagen.jpeg', titulo: 'Requisitos' },
      { src: '/faq/assets/images/imagen.jpeg', titulo: 'Flujograma' },
    ],
    documentos: [
      { nombre: 'Ver Reglamento', url: '/faq/assets/docs/doc1.pdf', tipo: 'pdf' },
    ],
  },
  {
    id: 4,
    categoria: 'Plazos',
    icono: CalendarCheck,
    pregunta: '¿Cuáles son los plazos para cada fase?',
    respuesta: 'Fase I tiene 3 meses (+1 mes de ampliación), Fase II tiene 1 año (+3 meses de ampliación), Fase III 15 días hábiles por jurado y Fase IV hasta 6 meses. Consulta tu cronograma personalizado en la plataforma.',
    imagenes: [],
    documentos: [],
  },
  {
    id: 5,
    categoria: 'Normativa',
    icono: Landmark,
    pregunta: '¿Dónde encuentro la normativa oficial?',
    respuesta: 'La normativa oficial está en el reglamento de grados y títulos de la UPT. Puedes visualizar los documentos adjuntos en este centro de ayuda o consultar en la sección de normativa.',
    imagenes: [],
    documentos: [
      { nombre: 'Reglamento UPT', url: '/faq/assets/docs/doc1.pdf', tipo: 'pdf' },
      { nombre: 'Guía complementaria', url: '/faq/assets/docs/doc2.pdf', tipo: 'pdf' },
    ],
  },
]

const CATEGORIAS = [...new Set(FAQS.map(f => f.categoria))]

function Faq() {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('Todas')
  const [abierto, setAbierto] = useState(null)
  const [imagenModal, setImagenModal] = useState(null)
  const [pdfModal, setPdfModal] = useState(null)

  const filtrados = useMemo(() => {
    return FAQS.filter(f => {
      const enCategoria = categoria === 'Todas' || f.categoria === categoria
      const enBusqueda = !busqueda || `${f.pregunta} ${f.respuesta} ${f.categoria}`.toLowerCase().includes(busqueda.toLowerCase())
      return enCategoria && enBusqueda
    })
  }, [busqueda, categoria])

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white">
          <div className="absolute -top-16 -right-16 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-cyan-400/20 rounded-full blur-3xl" />
          <div className="relative px-8 py-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl shadow-lg flex items-center">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300">Nueva sección · Centro de ayuda</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black">FAQ UPT</h1>
            <p className="text-blue-200 mt-2 max-w-xl">Resolvemos tus dudas sobre el trámite de grados y títulos, fases y documentación.</p>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Buscar pregunta</label>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-3 text-gray-400" />
                  <input
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ej: ¿cómo me titulo?..."
                    value={busqueda}
                    onChange={e => setBusqueda(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">Categoría</label>
                <select className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={categoria} onChange={e => setCategoria(e.target.value)}>
                  <option value="Todas">Todas las categorías</option>
                  {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {filtrados.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-sm border">
                <Search className="w-14 h-14 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-1">Sin resultados</h3>
                <p className="text-sm text-gray-500">Intenta con otro término o categoría.</p>
              </div>
            ) : (
              filtrados.map(faq => {
                const Icono = faq.icono || HelpCircle
                const open = abierto === faq.id
                return (
                  <div key={faq.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <button
                      onClick={() => setAbierto(open ? null : faq.id)}
                      className="w-full flex items-center gap-4 px-6 py-5 text-left hover:bg-gray-50 transition"
                    >
                      <div className="p-2.5 rounded-xl bg-blue-100 shrink-0">
                        <Icono size={20} className="text-blue-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">{faq.categoria}</p>
                        <h3 className="font-semibold text-gray-800 mt-0.5">{faq.pregunta}</h3>
                      </div>
                      <ChevronDown size={20} className={`text-gray-400 transition-transform duration-300 shrink-0 ${open ? 'rotate-180 text-blue-700' : ''}`} />
                    </button>

                    {open && (
                      <div className="border-t border-gray-100 bg-gray-50/60 px-6 py-5">
                        <p className="text-sm text-gray-600 leading-relaxed mb-4">{faq.respuesta}</p>

                        {faq.imagenes.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            {faq.imagenes.map((img, idx) => (
                              <button key={idx} onClick={() => setImagenModal(img)} className="group rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                                <div className="relative">
                                  <img src={img.src} alt={img.titulo} loading="lazy" className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300" />
                                  <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs font-medium px-3 py-2 text-center flex items-center justify-center gap-1">
                                    <ImageIcon size={13} /> {img.titulo}
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}

                        {faq.documentos.length > 0 && (
                          <div className="pt-4 border-t border-dashed border-gray-300">
                            <h4 className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1.5">
                              <FileText size={13} /> Documentos:
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {faq.documentos.map((doc, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => setPdfModal(doc)}
                                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition"
                                >
                                  <FileText size={15} /> {doc.nombre}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-100 rounded-2xl p-5 flex items-center gap-4">
            <BookOpen className="w-8 h-8 text-blue-700 shrink-0" />
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 text-sm">¿Necesitas más ayuda?</h3>
              <p className="text-sm text-gray-500">Consulta la normativa completa o contacta a la escuela profesional.</p>
            </div>
            <button onClick={() => setPdfModal({ nombre: 'Normativa completa', url: '/faq/assets/docs/doc1.pdf', tipo: 'pdf' })} className="flex items-center gap-1.5 px-4 py-2 bg-blue-900 text-white rounded-xl text-sm font-semibold hover:bg-blue-800 transition shrink-0">
              Ver normativa <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* LIGHTBOX IMAGEN */}
        {imagenModal && (
          <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 cursor-zoom-out" onClick={() => setImagenModal(null)}>
            <button className="absolute top-5 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-full transition" onClick={() => setImagenModal(null)}>
              <X size={24} className="text-white" />
            </button>
            <div className="max-w-4xl w-full text-center">
              <img src={imagenModal.src} alt={imagenModal.titulo} className="max-h-[85vh] w-auto mx-auto rounded-lg shadow-2xl" />
              <p className="text-white/80 text-sm mt-3">{imagenModal.titulo}</p>
            </div>
          </div>
        )}

        {/* MODAL PDF */}
        {pdfModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setPdfModal(null)}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-5 py-3 bg-gray-100 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-red-600" />
                  <h3 className="font-bold text-gray-800">{pdfModal.nombre}</h3>
                </div>
                <button onClick={() => setPdfModal(null)} className="p-2 hover:bg-gray-200 rounded-lg transition">
                  <X size={20} className="text-gray-600" />
                </button>
              </div>
              <div className="flex-1 bg-gray-800">
                <iframe src={pdfModal.url} title={pdfModal.nombre} className="w-full h-full" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Faq