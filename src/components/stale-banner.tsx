import type { ConnectionStatus } from "../types"

interface Props {
  status: ConnectionStatus
}

export function StaleBanner({ status }: Props) {
  if (status === "connected") return null

  return (
    <div
      className={`px-4 py-3 text-sm rounded border flex items-center gap-2 ${
        status === "reconnecting"
          ? "bg-yellow-50 border-yellow-300 text-yellow-800"
          : "bg-red-50 border-red-300 text-red-800"
      }`}
    >
      <span>⚠️</span>
      <span>
        {status === "reconnecting"
          ? "Connection lost — trying to reconnect..."
          : "Data may be stale. WebSocket disconnected."}
      </span>
      <span className="ml-auto text-xs font-medium uppercase opacity-60">
        {status}
      </span>
    </div>
  )
}
