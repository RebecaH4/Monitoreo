import { useState } from 'react'
import { useFleetSocket } from './hooks/useFleetSocket'
import { usePuntos } from './hooks/usePuntos'
import TabMonitor from './components/TabMonitor'
import TabPuntos from './components/TabPuntos'

const TABS = [
  { key: 'monitor', label: 'Monitoreo en Vivo' },
  { key: 'puntos', label: 'Gesti\u00f3n de Puntos Geogr\u00e1ficos' },
] as const

type TabKey = (typeof TABS)[number]['key']

export default function App() {
  const { fleets, connected } = useFleetSocket()
  const { puntos, loading, error, fetchPuntos, createPunto, deletePunto } = usePuntos()
  const [activeTab, setActiveTab] = useState<TabKey>('monitor')

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-dark-bg">
      <header className="flex-none bg-white border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div>
            <h1 className="text-xl font-semibold text-blue-900">Programa de Monitoreo</h1>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto px-4 pb-3">
          <div className="flex items-center gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-2 text-sm font-medium transition-all relative ${
                  activeTab === tab.key
                    ? 'text-blue-600'
                    : 'text-blue-500/70 hover:text-blue-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'monitor' ? (
          <TabMonitor
            fleets={fleets}
            connected={connected}
            puntos={puntos}
            onPuntosRefresh={fetchPuntos}
          />
        ) : (
          <TabPuntos
            puntos={puntos}
            loading={loading}
            error={error}
            onCreatePunto={createPunto}
            onDeletePunto={deletePunto}
            onRefresh={fetchPuntos}
          />
        )}
      </div>
    </div>
  )
}
