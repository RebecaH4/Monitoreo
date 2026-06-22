import { useCallback } from 'react'
import type { VehicleData, Punto } from '../types'

interface VehicleCardProps {
  vehicleId: string
  data: VehicleData
  fleet: string
  onClick: () => void
  expanded?: boolean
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
}

export default function VehicleCard({
  vehicleId,
  data,
  fleet,
  onClick,
  expanded,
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
}: VehicleCardProps) {
  const handleTrace = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    onTraceRoute()
  }, [onTraceRoute])

  const handleClear = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    onClearRoute()
  }, [onClearRoute])

  return (
    <div className="rounded-lg border border-dark-border overflow-hidden">
      <button
        onClick={onClick}
        className={`w-full text-left transition-colors ${
          expanded
            ? 'bg-blue-900/20 border-blue-500/30'
            : 'bg-dark-card hover:bg-dark-hover'
        }`}
      >
        <div className="p-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-blue-900 truncate flex items-center gap-1.5">
              {hasRoute && (
                <span className="w-2 h-2 rounded-full bg-blue-500" />
              )}
              {vehicleId}
            </span>
            <span className="text-xs text-blue-500 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full inline-block" />
              Online
            </span>
          </div>
          <div className="flex justify-between text-xs text-blue-600">
            <span>{data.speed_kmh.toFixed(1)} km/h</span>
            <span>{data.time}</span>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-dark-border bg-dark-card/50 px-3 py-3 space-y-3">
          <p className="text-[11px] text-blue-600 font-semibold flex items-center gap-1">
            Planificar Ruta A*
          </p>

          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">
              Punto de Inicio
            </label>
            <select
              value={originType}
              onChange={(e) => onOriginTypeChange(e.target.value as 'live' | 'punto')}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="live">Ubicaci&oacute;n Actual del Camion</option>
              <option value="punto">Seleccionar Punto Registrado</option>
            </select>
          </div>

          {originType === 'punto' && (
            <div>
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">
                Desde Punto
              </label>
              <select
                value={originPuntoId}
                onChange={(e) => onOriginPuntoIdChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Seleccionar origen</option>
                {puntos.map((p) => (
                  <option key={p.id} value={String(p.id)}>{p.nombre}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block">
              Punto de Destino
            </label>
            <select
              value={destinoId}
              onChange={(e) => onDestinoIdChange(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-dark-bg border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="">Seleccionar destino</option>
              {puntos.map((p) => (
                <option key={p.id} value={String(p.id)}>{p.nombre}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleTrace}
              disabled={loadingRoute || !destinoId || (originType === 'punto' && !originPuntoId)}
              className="flex-1 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {loadingRoute ? 'Calculando...' : 'Trazar Ruta'}
            </button>
            <button
              onClick={handleClear}
              disabled={!hasRoute}
              className="flex-1 py-2 rounded-lg text-sm font-medium border border-dark-border text-blue-600 hover:text-blue-900 hover:bg-dark-hover transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Quitar Ruta
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
