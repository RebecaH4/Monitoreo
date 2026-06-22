import { useEffect, useState, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import type { FleetState } from '../types'

const SOCKET_URL = import.meta.env.VITE_WS_URL || ''

export function useFleetSocket() {
  const [fleets, setFleets] = useState<FleetState>({})
  const [connected, setConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!SOCKET_URL) {
      console.warn('VITE_WS_URL not set — socket connection disabled')
      return
    }

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: Infinity,
      reconnectionDelay: 2000,
    })

    socketRef.current = socket

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('multiflota_actualizada', (data: FleetState) => {
      setFleets(data)
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  return { fleets, connected }
}
