import { Signal, Wifi } from "lucide-react"
import { clamp } from "@/utils/helpers"

interface StatusBarProps {
  time: string
  batteryPercent: number
  textColor: string
}

const BATTERY_WIDTH = 17
const BATTERY_HEIGHT = 7
const LOW_BATTERY_COLOR = "#ff3b30"

export const StatusBar = ({ time, batteryPercent, textColor }: StatusBarProps) => {
  const battery = clamp(Math.round(batteryPercent), 0, 100)
  const fillWidth = (battery / 100) * BATTERY_WIDTH
  const isLow = battery <= 20

  return (
    <div
      className="flex h-11 shrink-0 items-center justify-between px-5 text-[15px] font-semibold tabular-nums"
      style={{ color: textColor }}
    >
      <span>{time}</span>
      <div className="flex items-center gap-1.5">
        <Signal className="h-[13px] w-[13px]" strokeWidth={2.5} aria-hidden="true" />
        <Wifi className="h-[14px] w-[14px]" strokeWidth={2.5} aria-hidden="true" />
        <div className="flex items-center gap-1">
          <span className="text-[13px] font-medium">{battery}%</span>
          <svg width="25" height="12" viewBox="0 0 25 12" fill="none" aria-hidden="true">
            <rect
              x="1"
              y="1"
              width="20"
              height="10"
              rx="2.5"
              stroke="currentColor"
              strokeOpacity="0.6"
              strokeWidth="1"
            />
            <rect
              x="2.5"
              y="2.5"
              width={fillWidth}
              height={BATTERY_HEIGHT}
              rx="1.2"
              fill={isLow ? LOW_BATTERY_COLOR : "currentColor"}
            />
            <rect x="22" y="4" width="1.6" height="4" rx="0.8" fill="currentColor" fillOpacity="0.6" />
          </svg>
        </div>
      </div>
    </div>
  )
}
