import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, Calendar, Settings, ArrowLeft } from 'lucide-react'
import TabMensajes from '../components/TabMensajes'
import TabTurnos from '../components/TabTurnos'
import TabConfiguracion from '../components/TabConfiguracion'

const TABS = [
  { id: 'mensajes',       label: 'Mensajes',       Icon: MessageSquare },
  { id: 'turnos',         label: 'Turnos',         Icon: Calendar },
  { id: 'configuracion',  label: 'Configuración',  Icon: Settings },
]

export default function Dashboard() {
  const [tab, setTab] = useState('mensajes')
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <span className="text-xl">🦷</span>
            <div>
              <h1 className="font-bold text-gray-900">Panel de Control</h1>
              <p className="text-xs text-gray-500">Clínica Dental Sonrisa</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Sistema activo
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-gray-200 px-6">
        <div className="max-w-7xl mx-auto flex gap-1">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors ${
                tab === id ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              <Icon className="w-4 h-4" />{label}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {tab === 'mensajes'      && <TabMensajes />}
        {tab === 'turnos'        && <TabTurnos />}
        {tab === 'configuracion' && <TabConfiguracion />}
      </main>
    </div>
  )
}
