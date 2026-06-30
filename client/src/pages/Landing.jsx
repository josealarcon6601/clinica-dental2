import { Link } from 'react-router-dom'
import { MessageCircle, Calendar, Bot, CheckCircle, Clock, ChevronRight } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-lg text-gray-900">
            <span className="text-2xl">🦷</span> DentalIA
          </div>
          <Link to="/dashboard" className="flex items-center gap-1.5 bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-800 transition-colors">
            Dashboard <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 bg-gradient-to-br from-white via-blue-50 to-sky-100">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Disponible 24/7 por WhatsApp
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              Tu Clínica Dental,{' '}
              <span className="text-blue-700">Siempre Disponible</span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed mb-8">
              Sarah, nuestra recepcionista con IA, atiende a tus pacientes por WhatsApp las 24 horas.
              Agendá, cancelá y reprogramá turnos de forma automática.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/dashboard" className="flex items-center gap-2 bg-blue-700 text-white px-6 py-4 rounded-2xl text-lg font-semibold hover:bg-blue-800 transition-all shadow-lg shadow-blue-200">
                Ir al Dashboard <ChevronRight className="w-5 h-5" />
              </Link>
              <a href="#como-funciona" className="flex items-center gap-2 border-2 border-gray-200 text-gray-700 px-6 py-4 rounded-2xl text-lg font-semibold hover:border-blue-300 hover:text-blue-700 transition-colors">
                Cómo funciona
              </a>
            </div>
          </div>

          {/* Chat demo */}
          <div className="relative">
            <div className="bg-white rounded-3xl shadow-2xl p-6 border border-gray-100 max-w-sm mx-auto">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">🦷</div>
                <div>
                  <p className="font-semibold text-sm text-gray-900">Clínica Dental Sonrisa</p>
                  <p className="text-xs text-green-600 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-green-500 rounded-full" />En línea</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm p-3 max-w-[80%] text-sm text-gray-700">Hola! Quiero sacar un turno 😊</div>
                <div className="bg-blue-600 rounded-2xl rounded-tr-sm p-3 max-w-[80%] ml-auto text-sm text-white text-right">¡Hola! Soy Sarah 👋 ¿Para qué servicio y qué día te queda mejor?</div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm p-3 max-w-[80%] text-sm text-gray-700">Limpieza, el martes a las 15hs</div>
                <div className="bg-blue-600 rounded-2xl rounded-tr-sm p-3 max-w-[80%] ml-auto text-sm text-white text-right">✅ ¡Perfecto! Turno confirmado para el martes 15:00 hs. ¡Te esperamos!</div>
              </div>
            </div>
            <div className="absolute -top-3 -right-3 bg-green-400 text-white text-sm font-medium px-3 py-1.5 rounded-xl shadow-lg">✓ Confirmado</div>
            <div className="absolute -bottom-3 -left-3 bg-white border border-gray-100 text-sm shadow-lg px-3 py-1.5 rounded-xl">🤖 Responde en segundos</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Todo lo que necesitás, automatizado</h2>
            <p className="text-xl text-gray-500">Sarah maneja la recepción para que vos te enfoques en los pacientes</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <Clock className="w-7 h-7 text-blue-600" />, bg: 'bg-blue-50', t: 'Disponible 24/7', d: 'Tus pacientes pueden escribir a cualquier hora, incluso fines de semana y feriados.' },
              { icon: <Calendar className="w-7 h-7 text-green-600" />, bg: 'bg-green-50', t: 'Turnos Automáticos', d: 'Agendá, cancelá o reprogramá turnos directo desde WhatsApp. El calendario se actualiza en tiempo real.' },
              { icon: <Bot className="w-7 h-7 text-purple-600" />, bg: 'bg-purple-50', t: 'IA Inteligente', d: 'Respuestas instantáneas con GPT-4o. Sarah recuerda el contexto de cada conversación.' }
            ].map((c, i) => (
              <div key={i} className={`${c.bg} rounded-3xl p-8 hover:scale-105 transition-transform duration-300`}>
                <div className="mb-4">{c.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{c.t}</h3>
                <p className="text-gray-600 leading-relaxed">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" className="py-20 px-6 bg-gradient-to-b from-sky-50 to-white">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Cómo funciona</h2>
            <p className="text-xl text-gray-500">3 pasos y el paciente tiene su turno</p>
          </div>
          <div className="space-y-8">
            {[
              { n: '01', icon: <MessageCircle className="w-5 h-5 text-blue-600" />, t: 'El paciente escribe al WhatsApp de la clínica', d: 'Cualquier consulta o pedido de turno — por el mismo número de WhatsApp que ya conocen.' },
              { n: '02', icon: <Bot className="w-5 h-5 text-purple-600" />, t: 'Sarah (la IA) lo atiende al instante', d: 'En segundos responde con empatía, consulta disponibilidad y guía al paciente.' },
              { n: '03', icon: <CheckCircle className="w-5 h-5 text-green-600" />, t: 'El turno queda confirmado automáticamente', d: 'Se guarda en el sistema y aparece en el dashboard. El paciente recibe confirmación.' }
            ].map((s, i) => (
              <div key={i} className="flex gap-5 items-start">
                <div className="w-14 h-14 flex-shrink-0 bg-blue-700 text-white rounded-2xl flex items-center justify-center font-bold text-lg">{s.n}</div>
                <div className="pt-1">
                  <div className="flex items-center gap-2 mb-1">{s.icon}<h3 className="text-lg font-bold text-gray-900">{s.t}</h3></div>
                  <p className="text-gray-500 leading-relaxed">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-14 text-center">
            <Link to="/dashboard" className="inline-flex items-center gap-2 bg-blue-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-blue-800 transition-all shadow-lg shadow-blue-200">
              Acceder al Dashboard <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-semibold"><span className="text-xl">🦷</span> Clínica Dental Sonrisa</div>
          <p className="text-sm">Powered by GPT-4o + Twilio WhatsApp</p>
          <Link to="/dashboard" className="text-blue-400 hover:text-blue-300 text-sm transition-colors">Dashboard →</Link>
        </div>
      </footer>
    </div>
  )
}
