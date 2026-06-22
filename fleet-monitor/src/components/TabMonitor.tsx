import { useCallback, useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { FleetState, Punto } from '../types'
import Sidebar from './Sidebar'

const vehicleIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:40px;height:40px;background:rgba(37,99,235,0.9);border-radius:50%;border:2px solid #60a5fa;box-shadow:0 4px 12px rgba(37,99,235,0.5)"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"white\" width=\"20\" height=\"20\"><path d=\"M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z\"/></svg></div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
})

const puntoIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="display:flex;flex-direction:column;align-items:center"><div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:rgba(37,99,235,0.9);border-radius:50%;border:2px solid #60a5fa;box-shadow:0 4px 12px rgba(37,99,235,0.5)"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"white\" width=\"16\" height=\"16\"><path d=\"M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z\"/></svg></div></div>`,
  iconSize: [32, 40],
  iconAnchor: [16, 40],
})

const tollIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="display:flex;flex-direction:column;align-items:center"><div style="display:flex;align-items:center;justify-content:center;width:40px;height:30px;background:linear-gradient(180deg,#fbbf24,#f59e0b);border-radius:6px;border:2px solid #fcd34d;box-shadow:0 4px 10px rgba(245,158,11,0.25);padding:2px 6px"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" fill=\"white\"><path d=\"M3 11h18v2H3v-2zm2-6h2v4H5V5zm4 0h2v4H9V5zm4 0h2v4h-2V5zm4 0h2v4h-2V5zM5 17h14v2H5v-2z\"/></svg></div><span style=\"margin-top:4px;padding:1px 6px;background:rgba(0,0,0,0.45);border-radius:4px;font-size:10px;color:#fff7ed;font-weight:700;white-space:nowrap\">PEAJE</span></div>`,
  iconSize: [40, 54],
  iconAnchor: [20, 54],
})

const DEFAULT_CENTER: [number, number] = [19.4326, -99.1332]

interface RouteResult {
  coords: [number, number][]
  distance: number
}

interface TabMonitorProps {
  fleets: FleetState
  connected: boolean
  puntos: Punto[]
  onPuntosRefresh: () => Promise<void>
}

async function fetchRoute(
  origenLat: number, origenLng: number,
  destLat: number, destLng: number,
): Promise<RouteResult | null> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/${origenLng},${origenLat};${destLng},${destLat}?overview=full&geometries=geojson`
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    if (data.routes?.[0]?.geometry?.coordinates) {
      return {
        coords: data.routes[0].geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]),
        distance: data.routes[0].distance as number,
      }
    }
  } catch (err) {
    console.error('Error al obtener ruta:', err)
  }
  return null
}

async function fetchCasetas(): Promise<any[]> {
  try {
    const res = await fetch('/api/casetas')
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

async function fetchZonasPeligro(): Promise<any[]> {
  try {
    const res = await fetch('/api/zonas-peligro')
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

function extractTollPrice(nombre: string): number {
  const match = nombre.match(/Peaje:\s*\$(\d+\.\d+)/)
  return match ? parseFloat(match[1]) : 0
}

function FlyToController({
  focusVehicle,
  fleets,
  onFocusHandled,
}: {
  focusVehicle: { fleet: string; vehicleId: string } | null
  fleets: FleetState
  onFocusHandled: () => void
}) {
  const map = useMap()
  useEffect(() => {
    if (focusVehicle) {
      const vehicle = fleets[focusVehicle.fleet]?.[focusVehicle.vehicleId]
      if (vehicle?.fix) {
        map.flyTo([vehicle.lat, vehicle.lng], 14, { duration: 1 })
      }
      onFocusHandled()
    }
  }, [focusVehicle, fleets, map, onFocusHandled])
  return null
}

function TollBoothsLayer({ elements }: { elements: any[] }) {
  return (
    <>
      {elements.map((el) => {
        if (el.lat == null || el.lng == null) return null
        const name = el.nombre || 'Caseta'
        const cost = extractTollPrice(name)
        return (
          <Marker key={el.id} position={[el.lat, el.lng]} icon={tollIcon}>
            <Popup>
              <div className="text-sm">
                <p className="font-bold">{name}</p>
                {cost > 0 && (
                  <p className="text-yellow-600 font-semibold mt-1">${cost.toFixed(2)}</p>
                )}
              </div>
            </Popup>
          </Marker>
        )
      })}
    </>
  )
}

export default function TabMonitor({ fleets, connected, puntos, onPuntosRefresh }: TabMonitorProps) {
  const [expandedVid, setExpandedVid] = useState<string | null>(null)
  const [expandedFleet, setExpandedFleet] = useState<string | null>(null)
  const [focusVehicle, setFocusVehicle] = useState<{ fleet: string; vehicleId: string } | null>(null)
  const [originType, setOriginType] = useState<'live' | 'punto'>('live')
  const [originPuntoId, setOriginPuntoId] = useState('')
  const [destinoId, setDestinoId] = useState('')
  const [puntosCarretera, setPuntosCarretera] = useState<[number, number][]>([])
  const [loadingRoute, setLoadingRoute] = useState(false)
  const [routeError, setRouteError] = useState('')
  const [casetasEnRuta, setCasetasEnRuta] = useState<any[]>([])
  const [routeDistance, setRouteDistance] = useState(0)
  const [kml, setKml] = useState(5.5)
  const [precioLitro, setPrecioLitro] = useState(24.5)
  const [catalogoCasetas, setCatalogoCasetas] = useState<any[]>([])
  const [catalogoZonasPeligro, setCatalogoZonasPeligro] = useState<any[]>([])
  const [zonasRiesgoActivas, setZonasRiesgoActivas] = useState<any[]>([])
  const fleetsRef = useRef(fleets)
  fleetsRef.current = fleets
  const lastOriginRef = useRef<{ lat: number; lng: number } | null>(null)
  const catalogoCasetasRef = useRef<any[]>([])
  catalogoCasetasRef.current = catalogoCasetas
  const catalogoZonasRef = useRef<any[]>([])
  catalogoZonasRef.current = catalogoZonasPeligro

  const distanceKm = routeDistance / 1000
  const litrosConsumidos = distanceKm / kml
  const costoGasolina = litrosConsumidos * precioLitro
  const costoTotalCasetas = casetasEnRuta.reduce((sum, el) => sum + extractTollPrice(el.nombre || ''), 0)

  useEffect(() => {
    fetchCasetas().then(setCatalogoCasetas)
    fetchZonasPeligro().then(setCatalogoZonasPeligro)
  }, [])

  useEffect(() => {
    if (expandedVid) {
      onPuntosRefresh()
      fetchCasetas().then(setCatalogoCasetas)
      fetchZonasPeligro().then(setCatalogoZonasPeligro)
    }
  }, [expandedVid, onPuntosRefresh])

  useEffect(() => {
    if (!expandedVid) {
      setOriginType('live')
      setOriginPuntoId('')
      setDestinoId('')
      setPuntosCarretera([])
      setCasetasEnRuta([])
      setZonasRiesgoActivas([])
      setRouteDistance(0)
      lastOriginRef.current = null
    }
  }, [expandedVid])

  const handleVehicleClick = useCallback((fleet: string, vehicleId: string) => {
    setExpandedVid((prev) => (prev === vehicleId ? null : vehicleId))
    setExpandedFleet(fleet)
    setFocusVehicle({ fleet, vehicleId })
    setOriginType('live')
    setOriginPuntoId('')
    setDestinoId('')
    setPuntosCarretera([])
    setCasetasEnRuta([])
    setZonasRiesgoActivas([])
    setRouteDistance(0)
    setRouteError('')
    lastOriginRef.current = null
  }, [])

  const handleTraceRoute = useCallback(async () => {
    if (!expandedVid || !expandedFleet || !destinoId) return
    const destino = puntos.find((p) => String(p.id) === destinoId)
    if (!destino) return
    setLoadingRoute(true)
    setRouteError('')
    try {
      let result: RouteResult | null = null
      let origenLat = 0, origenLng = 0
      if (originType === 'live') {
        const vehicle = fleetsRef.current[expandedFleet]?.[expandedVid]
        if (!vehicle?.fix) {
          setRouteError('El vehículo no tiene datos de ubicación')
          return
        }
        origenLat = Number(vehicle.lat)
        origenLng = Number(vehicle.lng)
        result = await fetchRoute(origenLat, origenLng, Number(destino.lat), Number(destino.lng))
        if (result) lastOriginRef.current = { lat: origenLat, lng: origenLng }
      } else {
        const originPunto = puntos.find((p) => String(p.id) === originPuntoId)
        if (!originPunto) {
          setRouteError('Selecciona un punto de origen')
          return
        }
        origenLat = Number(originPunto.lat)
        origenLng = Number(originPunto.lng)
        result = await fetchRoute(origenLat, origenLng, Number(destino.lat), Number(destino.lng))
      }
      if (!result) {
        setRouteError('No se pudo calcular la ruta')
      } else {
        const puntosCamino = result.coords
        const casetasFiltradas = catalogoCasetasRef.current.filter((caseta: any) =>
          puntosCamino.some((punto: [number, number]) => {
            const diffLat = Math.abs(punto[0] - caseta.lat)
            const diffLng = Math.abs(punto[1] - caseta.lng)
            return diffLat < 0.000045 && diffLng < 0.000045
          }),
        )
        const zonasFiltradas = catalogoZonasRef.current.filter((zona: any) =>
          puntosCamino.some((punto: [number, number]) => {
            const dist = haversineMeters(punto[0], punto[1], Number(zona.lat), Number(zona.lng))
            return dist <= Number(zona.radio_metros)
          }),
        )
        const distanceKm = result.distance / 1000
        const delay = Math.min(Math.max(distanceKm * 0.05, 4), 15)
        await new Promise((r) => setTimeout(r, delay * 1000))
        setPuntosCarretera(result.coords)
        setRouteDistance(result.distance)
        setCasetasEnRuta(casetasFiltradas)
        setZonasRiesgoActivas(zonasFiltradas)
      }
    } catch (err) {
      console.error('Error ruta:', err)
      setRouteError('Error inesperado al calcular la ruta')
    } finally {
      setLoadingRoute(false)
    }
  }, [expandedVid, expandedFleet, destinoId, originType, originPuntoId, puntos])

  const handleClearRoute = useCallback(() => {
    setPuntosCarretera([])
    setCasetasEnRuta([])
    setZonasRiesgoActivas([])
    setRouteDistance(0)
    setRouteError('')
    lastOriginRef.current = null
  }, [])

  const handleFocusHandled = useCallback(() => {
    setFocusVehicle(null)
  }, [])

  useEffect(() => {
    if (puntosCarretera.length === 0 || !expandedVid || !expandedFleet || originType !== 'live') return
    if (!destinoId) return
    const vehicle = fleets[expandedFleet]?.[expandedVid]
    if (!vehicle?.fix) return
    const destino = puntos.find((p) => String(p.id) === destinoId)
    if (!destino) return
    const hasMoved =
      !lastOriginRef.current ||
      Math.abs(vehicle.lat - lastOriginRef.current.lat) > 0.00005 ||
      Math.abs(vehicle.lng - lastOriginRef.current.lng) > 0.00005
    if (hasMoved) {
      lastOriginRef.current = { lat: vehicle.lat, lng: vehicle.lng }
      fetchRoute(vehicle.lat, vehicle.lng, destino.lat, destino.lng).then((res) => {
        if (res) {
          const pts = res.coords
          const casetas = catalogoCasetasRef.current.filter((c: any) =>
            pts.some((p: [number, number]) => Math.abs(p[0] - c.lat) < 0.0006 && Math.abs(p[1] - c.lng) < 0.0006),
          )
          const zonas = catalogoZonasRef.current.filter((z: any) =>
            pts.some((p: [number, number]) => haversineMeters(p[0], p[1], Number(z.lat), Number(z.lng)) <= Number(z.radio_metros)),
          )
          setPuntosCarretera(pts)
          setRouteDistance(res.distance)
          setCasetasEnRuta(casetas)
          setZonasRiesgoActivas(zonas)
        }
      })
    }
  }, [fleets, expandedVid, expandedFleet, originType, destinoId, puntos])

  return (
    <>
      <main className="flex-1 relative">
        {loadingRoute && (
          <div className="absolute inset-0 z-[1000] bg-white/75 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <svg className="animate-spin h-10 w-10 text-blue-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              <p className="text-blue-900 text-xl font-semibold tracking-wide">Calculando ruta, espere...</p>
            </div>
          </div>
        )}
        {routeError && !loadingRoute && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-blue-900/80 text-blue-100 px-4 py-2 rounded-lg text-sm border border-blue-700/50 shadow-lg">
            {routeError}
          </div>
        )}
        <div className="rounded-lg overflow-hidden shadow w-full h-full">
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={6}
            className="w-full h-full"
            zoomControl={true}
          >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
          <FlyToController focusVehicle={focusVehicle} fleets={fleets} onFocusHandled={handleFocusHandled} />

          {puntosCarretera.length > 1 && (
            <Polyline positions={puntosCarretera} pathOptions={{ color: '#1e90ff', weight: 7, opacity: 0.9 }} />
          )}

          <TollBoothsLayer elements={casetasEnRuta} />

          {zonasRiesgoActivas.map((zona: any) => (
            <Circle
              key={zona.id}
              center={[Number(zona.lat), Number(zona.lng)]}
              radius={Number(zona.radio_metros)}
              pathOptions={{ color: '#7c3aed', fillColor: '#ede9fe', fillOpacity: 0.28, weight: 2 }}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{zona.nombre}</p>
                  <p className="text-purple-600 text-xs mt-1">Radio: {(Number(zona.radio_metros) / 1000).toFixed(1)} km</p>
                </div>
              </Popup>
            </Circle>
          ))}

          {Object.entries(fleets as any).map(([fleetName, vehicles]: [string, any]) =>
            Object.entries(vehicles as any).map(([vehicleId, data]: [string, any]) =>
              data.fix ? (
                <Marker key={`${fleetName}-${vehicleId}`} position={[data.lat, data.lng]} icon={vehicleIcon}>
                  <Popup>
                    <div className="text-sm min-w-[160px]">
                      <p className="font-bold text-base mb-1">{vehicleId.toUpperCase()}</p>
                      <hr className="border-gray-300 mb-2" />
                      <p><strong>Flota:</strong> {fleetName}</p>
                      <p><strong>Velocidad:</strong> {data.speed_kmh.toFixed(1)} km/h</p>
                      <p><strong>Hora GPS:</strong> {data.time}</p>
                    </div>
                  </Popup>
                </Marker>
              ) : null
            )
          )}

          {puntos.map((p) => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={puntoIcon}>
              <Popup>{p.nombre}</Popup>
            </Marker>
          ))}
        </MapContainer>
        </div>
      </main>
      <Sidebar
        fleets={fleets}
        connected={connected}
        onVehicleClick={handleVehicleClick}
        expandedVid={expandedVid}
        puntos={puntos}
        originType={originType}
        onOriginTypeChange={setOriginType}
        originPuntoId={originPuntoId}
        onOriginPuntoIdChange={setOriginPuntoId}
        destinoId={destinoId}
        onDestinoIdChange={setDestinoId}
        onTraceRoute={handleTraceRoute}
        onClearRoute={handleClearRoute}
        hasRoute={puntosCarretera.length > 0}
        loadingRoute={loadingRoute}
        kml={kml}
        onKmlChange={setKml}
        precioLitro={precioLitro}
        onPrecioLitroChange={setPrecioLitro}
        distanceKm={distanceKm}
        litrosConsumidos={litrosConsumidos}
        costoGasolina={costoGasolina}
        casetasCount={casetasEnRuta.length}
        costoTotalCasetas={costoTotalCasetas}
        riskCount={zonasRiesgoActivas.length}
      />
    </>
  )
}
