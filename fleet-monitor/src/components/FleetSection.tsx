import { useState } from 'react'
import type { FleetData, Punto } from '../types'
import VehicleCard from './VehicleCard'

interface FleetSectionProps {
  fleetName: string
  vehicles: FleetData
  onVehicleClick: (vehicleId: string) => void
  expandedVid?: string | null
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
  defaultOpen?: boolean
}

export default function FleetSection({
  fleetName,
  vehicles,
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
  defaultOpen = true,
}: FleetSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const entries = Object.entries(vehicles)

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-blue-700 hover:text-blue-900 hover:bg-dark-hover transition-colors"
      >
        <span className="uppercase tracking-wider">{fleetName}</span>
        <span className="flex items-center gap-2">
          <span className="text-xs text-blue-600 font-normal">
            {entries.length} vehículo{entries.length !== 1 ? 's' : ''}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="px-3 pb-3 space-y-2">
          {entries.map(([vehicleId, data]) => (
            <VehicleCard
              key={vehicleId}
              vehicleId={vehicleId}
              data={data}
              fleet={fleetName}
              onClick={() => onVehicleClick(vehicleId)}
              expanded={expandedVid === vehicleId}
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
          ))}
        </div>
      )}
    </div>
  )
}
