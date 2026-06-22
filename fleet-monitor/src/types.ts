export interface VehicleData {
  fix: boolean
  lat: number
  lng: number
  speed_kmh: number
  satellites: number
  time: string
}

export interface FleetData {
  [vehicleId: string]: VehicleData
}

export interface FleetState {
  [fleetName: string]: FleetData
}

export type FleetEvent = FleetState

export interface Punto {
  id: number
  nombre: string
  lat: number
  lng: number
}

export interface RouteRequest {
  origin: { lat: number; lng: number }
  destination: { lat: number; lng: number }
  waypoints?: { location: { lat: number; lng: number }; stopover: boolean }[]
}
