import { useEffect, useRef, useState } from "react"

import type { ConnectionStatus } from "../types"

interface Options {
  tenantId: string
  onMessage: (update: { id: string; revenue: number; users: number }) => void
}

export function useAnalyticsWebSocket({ tenantId, onMessage }: Options) {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected")

  const onMessageRef = useRef(onMessage)
  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    let cancelled = false
    let intervalId: number | null = null
    let timeoutId: number | null = null
    let retries = 0
    const MAX_RETRIES = 5

    function cleanup() {
      cancelled = true
      if (intervalId) clearInterval(intervalId)
      if (timeoutId) clearTimeout(timeoutId)
    }

    function connect() {
      if (cancelled || retries >= MAX_RETRIES) {
        setStatus("disconnected")
        return
      }

      const failed = Math.random() < 0.15
      // const failed = window.__SIMULATE_WS_DROP ?? false

      if (failed) {
        setStatus("disconnected")
        const delay = 1000 * 2 ** retries // exponential backoff
        retries++
        timeoutId = window.setTimeout(connect, delay)
        return
      }

      retries = 0
      setStatus("connected")

      intervalId = window.setInterval(() => {
        const rowIndex = Math.floor(Math.random() * 10000) + 1
        onMessageRef.current({
          id: `row-${rowIndex}`,
          revenue: Math.floor(Math.random() * 500000) + 10000,
          users: Math.floor(Math.random() * 20000) + 100,
        })
      }, 800)
    }

    if (retries > 0) setStatus("reconnecting")
    connect()

    return cleanup
  }, [tenantId])

  return { status }
}
