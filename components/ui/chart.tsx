"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Types
───────────────────────────────────────────────────────────────── */

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    color?: string
    icon?: React.ComponentType
  }
}

type ChartContextProps = { config: ChartConfig }

const ChartContext = React.createContext<ChartContextProps | null>(null)

function useChart() {
  const context = React.useContext(ChartContext)
  if (!context) throw new Error("useChart must be used within a <ChartContainer />")
  return context
}

/* ─────────────────────────────────────────────────────────────────
   ChartContainer
───────────────────────────────────────────────────────────────── */

export function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"]
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`

  // Build CSS variables from config colors
  const colorVars = Object.entries(config).reduce<Record<string, string>>((acc, [key, val]) => {
    if (val.color) acc[`--color-${key}`] = val.color
    return acc
  }, {})

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        className={cn(
          "flex justify-center text-xs",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50",
          "[&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border",
          "[&_.recharts-radial-bar-background-sector]:fill-muted",
          "[&_.recharts-dot[stroke='#fff']]:stroke-transparent",
          "[&_.recharts-layer]:outline-none",
          "[&_.recharts-sector]:outline-none",
          "[&_.recharts-sector[stroke='#fff']]:stroke-transparent",
          "[&_.recharts-surface]:outline-none",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted",
          className,
        )}
        style={colorVars as React.CSSProperties}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ChartTooltip
───────────────────────────────────────────────────────────────── */

export const ChartTooltip = RechartsPrimitive.Tooltip

export function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  hideLabel = false,
  nameKey,
  indicator = "dot",
}: {
  active?: boolean
  payload?: Array<{
    name?: string
    value?: number | string
    color?: string
    dataKey?: string | number
    payload?: Record<string, unknown>
    [key: string]: unknown
  }>
  label?: string
  className?: string
  hideLabel?: boolean
  nameKey?: string
  indicator?: "dot" | "line" | "dashed"
}) {
  const { config } = useChart()

  if (!active || !payload?.length) return null

  return (
    <div
      className={cn(
        "grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
        className,
      )}
    >
      {!hideLabel && label && (
        <p className="font-medium text-foreground">{config[label]?.label ?? label}</p>
      )}
      <div className="grid gap-1.5">
        {payload.map((item, i) => {
          const key = nameKey || item.name || item.dataKey?.toString() || "value"
          const itemConfig = config[key] ?? config[item.dataKey?.toString() ?? ""] ?? {}
          const color = itemConfig.color ?? item.color

          return (
            <div
              key={i}
              className="flex w-full items-center gap-2"
            >
              {indicator === "dot" && (
                <span
                  className="h-2 w-2 shrink-0 rounded-sm"
                  style={{ backgroundColor: color }}
                />
              )}
              {indicator === "line" && (
                <span
                  className="h-0.5 w-4 shrink-0"
                  style={{ backgroundColor: color }}
                />
              )}
              <span className="text-muted-foreground">{itemConfig.label ?? item.name}</span>
              <span className="ml-auto font-mono font-medium tabular-nums text-foreground">
                {typeof item.value === "number" ? item.value.toLocaleString("pt-BR") : item.value}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ChartLegend
───────────────────────────────────────────────────────────────── */

export const ChartLegend = RechartsPrimitive.Legend

export function ChartLegendContent({
  payload,
  className,
  nameKey,
}: {
  payload?: Array<{ value: string; color?: string }>
  className?: string
  nameKey?: string
}) {
  const { config } = useChart()
  if (!payload?.length) return null

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-4 text-xs", className)}>
      {payload.map((item) => {
        const key = nameKey ?? item.value
        const itemConfig = config[key] ?? {}
        return (
          <div key={item.value} className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-sm"
              style={{ backgroundColor: itemConfig.color ?? item.color }}
            />
            <span className="text-muted-foreground">{itemConfig.label ?? item.value}</span>
          </div>
        )
      })}
    </div>
  )
}
