import { useCallback, useState, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import type { Punto } from '../types'

const DEFAULT_CENTER: [number, number] = [19.4326, -99.1332]

interface TabPuntosProps {
  puntos: Punto[]
  loading: boolean
  error: string | null
  onCreatePunto: (nombre: string, lat: number, lng: number) => Promise<void>
  onDeletePunto: (id: number) => Promise<void>
  onRefresh: () => Promise<void>
}

const puntoIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:#2563eb;border-radius:50%;border:2px solid rgba(59,130,246,0.25);box-shadow:0 4px 12px rgba(37,99,235,0.25);"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 20 20\" fill=\"white\" width=\"14\" height=\"14\"><path d=\"M10 2a6 6 0 00-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 00-6-6zm0 8a2 2 0 110-4 2 2 0 010 4z\"/></svg></div>`,
  iconSize: [32, 32],
})

const savedIcon = L.divIcon({
  className: 'saved-marker',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;background:#1e40af;border-radius:50%;border:2px solid rgba(30,64,175,0.18);"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 20 20\" fill=\"white\" width=\"12\" height=\"12\"><path d=\"M10 2a6 6 0 00-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 00-6-6zm0 8a2 2 0 110-4 2 2 0 010 4z\"/></svg></div>`,
  iconSize: [28, 28],
})

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function DraggablePreview({
  position,
  onDragEnd,
}: {
  position: [number, number]
  onDragEnd: (lat: number, lng: number) => void
}) {
  const ref = useRef<any>(null)
  return (
    <Marker
      position={position}
      icon={puntoIcon}
      draggable
      eventHandlers={{
        dragend() {
          const el = ref.current
          if (!el) return
          const latlng = el.getLatLng()
          onDragEnd(latlng.lat, latlng.lng)
        },
      }}
      ref={ref}
    />
  )
}

export default function TabPuntos({
  puntos,
  loading,
  error,
  onCreatePunto,
  onDeletePunto,
  onRefresh,
}: TabPuntosProps) {
  const mapRef = useRef<any>(null)
  const [previewPos, setPreviewPos] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_CENTER[0],
    lng: DEFAULT_CENTER[1],
  })
  const [nombre, setNombre] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setPreviewPos({ lat, lng })
    setSaveError('')
  }, [])

  const handleDragEnd = useCallback((lat: number, lng: number) => {
    setPreviewPos({ lat, lng })
  }, [])

  const handleSave = useCallback(async () => {
    const trimmed = nombre.trim()
    if (!trimmed) return
    setSaving(true)
    setSaveError('')
    try {
      await onCreatePunto(trimmed, previewPos.lat, previewPos.lng)
      setNombre('')
    } catch {
      setSaveError('Error al guardar el punto')
    } finally {
      setSaving(false)
    }
  }, [nombre, previewPos, onCreatePunto])

  const handleDelete = useCallback(
    async (id: number) => {
      setDeletingId(id)
      try {
        await onDeletePunto(id)
      } catch {
      } finally {
        setDeletingId(null)
      }
    },
    [onDeletePunto]
  )

  return (
    <div className="flex-1 flex overflow-hidden">
      <aside className="w-[35%] min-w-[280px] h-full flex flex-col bg-dark-bg border-r border-dark-border overflow-y-auto">
        <div className="px-4 py-4 border-b border-dark-border">
          <h2 className="text-sm font-bold text-blue-900 uppercase tracking-wider">Gestión de Puntos</h2>
          <p className="text-[11px] text-blue-600 mt-0.5">Administra puntos geográficos en SQLite</p>
        </div>

        <div className="px-4 py-4 border-b border-dark-border space-y-3">
          <h3 className="text-[10px] text-blue-600 uppercase tracking-widest">Nuevo Punto</h3>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-blue-600 block mb-1">Latitud</label>
              <input
                value={previewPos.lat.toFixed(6)}
                readOnly
                className="w-full bg-dark-card border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] text-blue-600 block mb-1">Longitud</label>
              <input
                value={previewPos.lng.toFixed(6)}
                readOnly
                className="w-full bg-dark-card border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-blue-600 block mb-1">Nombre del Marcador</label>
            <input
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value)
                setSaveError('')
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="Ej: Punto de Control Alfa"
              className="w-full bg-dark-card border border-dark-border rounded-lg px-3 py-2 text-sm text-blue-900 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 disabled:opacity-40"
            />
          </div>

          {saveError && <p className="text-[11px] text-red-400">{saveError}</p>}

          <button
            onClick={handleSave}
            disabled={saving || !nombre.trim()}
            className="w-full py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
          >
            {saving ? (
              <span className="flex items-center gap-1.5">Guardando...</span>
            ) : (
              <span className="flex items-center gap-1.5">Guardar Punto</span>
            )}
          </button>

          <p className="text-[10px] text-blue-600 text-center">Arrastra el marcador o haz clic en el mapa para cambiar la ubicación</p>
        </div>

        <div className="px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] text-blue-600 uppercase tracking-widest">Puntos Guardados ({puntos.length})</h3>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="text-blue-500 hover:text-blue-700 p-1 rounded transition-colors"
              title="Recargar lista"
            >
              ↻
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-6">Cargando...</div>
          ) : error ? (
            <div className="bg-red-900/40 border border-red-700/50 rounded-lg px-3 py-2 text-xs text-red-300">{error}</div>
          ) : puntos.length === 0 ? (
            <p className="text-xs text-blue-600 text-center py-3">No hay puntos guardados aún</p>
          ) : (
            <div className="space-y-1.5 max-h-64 overflow-y-auto">
              {puntos.map((p) => (
                <div key={p.id} className="bg-dark-card rounded-lg px-3 py-2 border border-dark-border flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-blue-900 truncate">{p.nombre}</p>
                    <p className="text-[10px] text-blue-600 font-mono">{p.lat.toFixed(4)}, {p.lng.toFixed(4)}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(p.id)}
                    disabled={deletingId === p.id}
                    className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-900/30 transition-colors disabled:opacity-40"
                    title="Eliminar punto"
                  >
                    {deletingId === p.id ? '...' : '🗑'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 relative">
        <MapContainer center={DEFAULT_CENTER} zoom={12} className="w-full h-full" zoomControl>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <MapClickHandler onClick={handleMapClick} />
          <DraggablePreview position={[previewPos.lat, previewPos.lng]} onDragEnd={handleDragEnd} />
          {puntos.map((p) => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={savedIcon}>
              <Popup>
                <div className="text-sm text-blue-900 font-medium">{p.nombre}</div>
                <div className="text-xs text-blue-600">{p.lat.toFixed(6)}, {p.lng.toFixed(6)}</div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </main>
    </div>
  )
}
