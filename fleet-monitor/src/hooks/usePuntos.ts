import { useState, useEffect, useCallback } from 'react'
import type { Punto } from '../types'

export function usePuntos() {
  const [puntos, setPuntos] = useState<Punto[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPuntos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/puntos')
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || `Error ${res.status}`)
      }
      const raw = await res.json()
      setPuntos(Array.isArray(raw) ? raw : raw.puntos ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar puntos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPuntos()
  }, [fetchPuntos])

  const createPunto = useCallback(async (nombre: string, lat: number, lng: number) => {
    const res = await fetch('/api/puntos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, lat, lng }),
    })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Error ${res.status}`)
    }
    await fetchPuntos()
  }, [fetchPuntos])

  const deletePunto = useCallback(async (id: number) => {
    const res = await fetch(`/api/puntos/${id}`, { method: 'DELETE' })
    if (!res.ok) {
      const text = await res.text()
      throw new Error(text || `Error ${res.status}`)
    }
    await fetchPuntos()
  }, [fetchPuntos])

  return { puntos, loading, error, fetchPuntos, createPunto, deletePunto }
}
