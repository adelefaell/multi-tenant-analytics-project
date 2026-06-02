import { useCallback, useEffect, useRef, useState } from "react"

import type { ConnectionStatus } from "../types"

interface UseWebSocketOptions {
  tenantId?: string
  onMessage: (data: { id: string; revenue: number; users: number }) => void
}

export const useAnalyticsWebSocket = ({
  // tenantId,
  onMessage,
}: UseWebSocketOptions) => {
  const [status, setStatus] = useState<ConnectionStatus>("disconnected")
  const retryCountRef = useRef(0)
  const maxRetries = 5
  const timeoutRef = useRef<number | null>(null)
  const intervalRef = useRef<number | null>(null)

  const onMessageRef = useRef(onMessage)
  useEffect(() => {
    onMessageRef.current = onMessage
  }, [onMessage])

  const connect = useCallback(
    () => {
      // console.log(
      //   `WebSocket -> Syncing real-time channel for tenant context: ${tenantId}`,
      // )

      if (retryCountRef.current >= maxRetries) {
        setStatus("disconnected")
        return
      }

      if (retryCountRef.current > 0) {
        setStatus("reconnecting")
      } else {
        setStatus("connected")
      }

      const shouldFail = Math.random() < 0.15

      if (shouldFail && retryCountRef.current < maxRetries) {
        setStatus("disconnected")
        const delay = 1000 * 2 ** retryCountRef.current

        retryCountRef.current += 1
        timeoutRef.current = window.setTimeout(() => {
          connect()
        }, delay)
        return
      }

      retryCountRef.current = 0
      setStatus("connected")

      intervalRef.current = window.setInterval(() => {
        const randomRowIndex = Math.floor(Math.random() * 10000) + 1
        onMessageRef.current({
          id: `row-${randomRowIndex}`,
          revenue: Math.floor(Math.random() * 500000) + 10000,
          users: Math.floor(Math.random() * 20000) + 100,
        })
      }, 800)
    },
    [
      // tenantId
    ],
  )

  useEffect(() => {
    retryCountRef.current = 0
    connect()

    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
      if (intervalRef.current) window.clearInterval(intervalRef.current)
    }
  }, [connect])

  return { status }
}
