import { useEffect, useState, useCallback } from 'react'
import { applicationApi } from '../services/api'
import type { Application } from '../types'

interface UseApplicationListOptions {
  status?: string
  search?: string
  page?: number
  limit?: number
}

export function useApplicationList(options: UseApplicationListOptions = {}) {
  const [applications, setApplications] = useState<Application[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(() => {
    setIsLoading(true)
    setError(null)
    applicationApi
      .list({ ...options })
      .then((res) => {
        setApplications(res.data)
        setTotal(res.total)
      })
      .catch(() => setError('Gagal memuat data'))
      .finally(() => setIsLoading(false))
  }, [options.status, options.search, options.page, options.limit])

  useEffect(() => {
    fetch()
  }, [fetch])

  return { applications, total, isLoading, error, refetch: fetch }
}
