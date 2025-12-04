import { useCallback, useEffect, useState } from 'react'
import { Vehicle } from '../types/tracker'
import { fetchVehicles } from '../services/trackerService'

export const useVehicles = (userId?: string) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!userId) {
      setVehicles([])
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await fetchVehicles(userId)
      setVehicles(data)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { vehicles, loading, error, refresh }
}
