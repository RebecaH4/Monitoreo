import type { FleetState, Punto } from '../types'
import FleetSection from './FleetSection'

interface SidebarProps {
  fleets: FleetState
  connected: boolean
  onVehicleClick: (fleet: string, vehicleId: string) => void
  expandedVid: string | null
  puntos: Punto[]
  originType: 'live' | 'punto'
  onOriginTypeChange: (t: 'live' | 'punto') => void
  originPuntoId: string
  onOriginPuntoIdChange: (id: string) => void
  destinoId: string
  onDestinoIdChange: (id: string) => void
  onTraceRoute: () => void
  onClearRoute: () => void
  hasRoute: boolean
  loadingRoute: boolean
  kml: number
  onKmlChange: (v: number) => void
  precioLitro: number
  onPrecioLitroChange: (v: number) => void
  distanceKm: number
  litrosConsumidos: number
  costoGasolina: number
  casetasCount: number
  costoTotalCasetas: number
  riskCount: number
}

export default function Sidebar({
  fleets,
  connected,
  onVehicleClick,
  expandedVid,
  puntos,
  originType,
  onOriginTypeChange,
  originPuntoId,
  onOriginPuntoIdChange,
  destinoId,
  onDestinoIdChange,
  onTraceRoute,
  onClearRoute,
  hasRoute,
  loadingRoute,
  kml,
  onKmlChange,
  precioLitro,
  onPrecioLitroChange,
  distanceKm,
  litrosConsumidos,
  costoGasolina,
  casetasCount,
  costoTotalCasetas,
  riskCount,
}: SidebarProps) {
  const fleetNames = Object.keys(fleets)
  const totalVehicles = fleetNames.reduce((sum, n) => sum + Object.keys(fleets[n]).length, 0)

  return (
    <aside className="w-64 min-w-[16rem] h-full flex flex-col bg-white border-r border-dark-border shadow-sm">
      <div className="px-4 py-3 flex items-start justify-between">
        <div>
          <h1 className="text-base font-semibold text-blue-900 tracking-tight">Monitoreo</h1>
          <div className="mt-2">
            <div className="bg-blue-50 rounded-lg px-3 py-2 text-sm text-blue-700 font-medium">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${connected ? 'bg-blue-500' : 'bg-blue-200'}`} />
                  <span>{connected ? 'Conectado' : 'Desconectado'}</span>
                </div>
                <div className="text-sm">{totalVehicles} vehículos</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 border-b border-dark-border">
        <h3 className="text-[11px] text-blue-600 uppercase tracking-widest mb-2">Combustible</h3>
        <div className="space-y-2">
          <div>
            <label className="text-[10px] text-blue-600 block mb-1">Rendimiento (Km/L)</label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={kml}
              onChange={(e) => onKmlChange(parseFloat(e.target.value) || 10)}
              className="w-full bg-white border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
          <div>
            <label className="text-[10px] text-blue-600 block mb-1">Precio por Litro ($)</label>
            <input
              type="number"
              min={0.01}
              step={0.5}
              value={precioLitro}
              onChange={(e) => onPrecioLitroChange(parseFloat(e.target.value) || 24.5)}
              className="w-full bg-white border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col">
        <div className="flex-1">
          {fleetNames.length === 0 ? (
            <div className="flex items-center justify-center h-24 text-blue-600 text-sm px-4 text-center">
              {connected ? 'Esperando datos de flotas...' : 'Conectando con el servidor...'}
            </div>
          ) : (
            fleetNames.map((name) => (
              <FleetSection
                key={name}
                fleetName={name}
                vehicles={fleets[name]}
                onVehicleClick={(vid) => onVehicleClick(name, vid)}
                expandedVid={expandedVid}
                puntos={puntos}
                originType={originType}
                onOriginTypeChange={onOriginTypeChange}
                originPuntoId={originPuntoId}
                onOriginPuntoIdChange={onOriginPuntoIdChange}
                destinoId={destinoId}
                onDestinoIdChange={onDestinoIdChange}
                onTraceRoute={onTraceRoute}
                onClearRoute={onClearRoute}
                hasRoute={hasRoute}
                loadingRoute={loadingRoute}
              />
            ))
          )}
        </div>
      </div>

      {riskCount > 0 && (
        <div className="px-4 py-2 bg-purple-700/80 border-t border-purple-500/30 animate-pulse">
          <p className="text-xs text-purple-100 font-bold text-center">
            Atención: la ruta seleccionada cruza por {riskCount} zona{riskCount > 1 ? 's' : ''}
          </p>
        </div>
      )}
      {hasRoute && (
        <div className="border-t border-dark-border bg-dark-card/30">
          <div className="px-4 pt-3 pb-3 space-y-2.5">
            <h3 className="text-[10px] text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.75-13a.75.75 0 00-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 000-1.5h-3.25V5z" clipRule="evenodd" />
              </svg>
              Resumen de Viaje
            </h3>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div className="bg-dark-card rounded-lg px-2.5 py-2 border border-dark-border col-span-2">
                <p className="text-[10px] text-blue-600">Distancia Total</p>
                <p className="text-sm font-bold text-blue-900">{distanceKm.toFixed(1)} km</p>
              </div>

              <div className="bg-dark-card rounded-lg px-2.5 py-2 border border-dark-border">
                <p className="text-[10px] text-blue-600">Litros Consumidos</p>
                <p className="text-sm font-bold text-blue-900">{litrosConsumidos.toFixed(1)} L</p>
              </div>

              <div className="bg-dark-card rounded-lg px-2.5 py-2 border border-dark-border">
                <p className="text-[10px] text-blue-600">Costo Gasolina</p>
                <p className="text-sm font-bold text-blue-600">${costoGasolina.toFixed(2)}</p>
              </div>

              <div className="bg-dark-card rounded-lg px-2.5 py-2 border border-dark-border">
                <p className="text-[10px] text-blue-600">Casetas</p>
                <p className="text-sm font-bold text-blue-900 flex items-center gap-1">
                  {casetasCount}
                  {casetasCount > 0 && (
                    <span className="text-[10px] text-blue-600 font-normal">
                      (${costoTotalCasetas.toFixed(0)})
                    </span>
                  )}
                </p>
              </div>

              <div className="bg-dark-card rounded-lg px-2.5 py-2 border border-dark-border">
                <p className="text-[10px] text-purple-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block" />
                  Alertas de Riesgo
                </p>
                <p className="text-sm font-bold text-purple-500">{riskCount}</p>
              </div>
            </div>

            <div className="bg-dark-card rounded-lg px-2.5 py-2 border border-blue-500/30 bg-blue-900/10">
              <p className="text-[10px] text-blue-600">Costo Total Estimado</p>
              <p className="text-base font-bold text-blue-600">
                ${(costoGasolina + costoTotalCasetas).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
