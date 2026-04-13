"use client"

import * as React from "react"
import Link from "next/link"
import {
  Clock,
  Hash,
  MoreHorizontal,
  Plus,
  Sparkles,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type ChannelStatus = "pending" | "active" | "awaiting_approval" | "closed"

interface Channel {
  id: string
  name: string
  type: "credit" | "repasse" | "liquidity" | "internal" | "ai"
  status: ChannelStatus
  participants: string[]
  taskCount: number
  lastActivity: string
  value?: string
  isAI?: boolean
}

const COLUMNS: { key: ChannelStatus; label: string; color: string }[] = [
  { key: "pending", label: "Pendente", color: "text-muted-foreground" },
  { key: "active", label: "Em andamento", color: "text-emerald-400" },
  { key: "awaiting_approval", label: "Aguardando aprovação", color: "text-amber-400" },
  { key: "closed", label: "Concluído", color: "text-muted-foreground" },
]

const CHANNELS: Channel[] = [
  {
    id: "ch-001",
    name: "construtora-horizonte",
    type: "credit",
    status: "awaiting_approval",
    participants: ["P", "J"],
    taskCount: 3,
    lastActivity: "há 2 min",
    value: "R$ 3,4M",
  },
  {
    id: "ch-002",
    name: "incorporadora-boa-vista",
    type: "repasse",
    status: "active",
    participants: ["P", "A", "J"],
    taskCount: 7,
    lastActivity: "há 45 min",
    value: "R$ 7,1M",
  },
  {
    id: "ch-003",
    name: "spe-rio-claro",
    type: "credit",
    status: "active",
    participants: ["M"],
    taskCount: 2,
    lastActivity: "há 1h",
    value: "R$ 1,9M",
  },
  {
    id: "ch-004",
    name: "grupo-terraco",
    type: "repasse",
    status: "closed",
    participants: ["P", "J"],
    taskCount: 12,
    lastActivity: "há 3 dias",
    value: "R$ 12,0M",
  },
  {
    id: "ch-005",
    name: "fii-patrimonial",
    type: "liquidity",
    status: "active",
    participants: ["S"],
    taskCount: 5,
    lastActivity: "há 2h",
    value: "R$ 5,5M",
  },
  {
    id: "ch-006",
    name: "liquidez-001",
    type: "ai",
    status: "active",
    participants: ["P"],
    taskCount: 1,
    lastActivity: "há 30 min",
    isAI: true,
  },
  {
    id: "ch-007",
    name: "revisao-trimestral",
    type: "internal",
    status: "pending",
    participants: ["P", "A", "M", "J"],
    taskCount: 0,
    lastActivity: "há 4h",
  },
  {
    id: "ch-008",
    name: "construtora-agora",
    type: "credit",
    status: "pending",
    participants: ["A"],
    taskCount: 1,
    lastActivity: "há 6h",
    value: "R$ 2,2M",
  },
]

const TYPE_LABELS: Record<Channel["type"], string> = {
  credit: "Crédito",
  repasse: "Repasse",
  liquidity: "Liquidez",
  internal: "Interno",
  ai: "IA",
}

const TYPE_COLORS: Record<Channel["type"], string> = {
  credit: "bg-chart-2/15 text-chart-2",
  repasse: "bg-chart-1/15 text-chart-1",
  liquidity: "bg-emerald-400/15 text-emerald-400",
  internal: "bg-muted text-muted-foreground",
  ai: "bg-violet-400/15 text-violet-400",
}

/* ─────────────────────────────────────────────────────────────────
   ChannelCard
───────────────────────────────────────────────────────────────── */

function ChannelCard({ channel }: { channel: Channel }) {
  return (
    <Link
      href={`/channels/${channel.name}`}
      className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3 hover:border-border/80 hover:bg-card/80 transition-colors cursor-pointer"
    >
      {/* Name + menu */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {channel.isAI ? (
            <Sparkles className="size-3.5 shrink-0 text-violet-400" />
          ) : (
            <Hash className="size-3.5 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate text-sm font-medium text-card-foreground">
            {channel.name}
          </span>
        </div>
        <button
          onClick={(e) => e.preventDefault()}
          className="shrink-0 flex size-5 items-center justify-center rounded text-muted-foreground hover:text-foreground transition-colors"
        >
          <MoreHorizontal className="size-3.5" />
        </button>
      </div>

      {/* Type badge + value */}
      <div className="flex items-center gap-1.5">
        <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium", TYPE_COLORS[channel.type])}>
          {TYPE_LABELS[channel.type]}
        </span>
        {channel.value && (
          <span className="text-xs text-muted-foreground tabular-nums">{channel.value}</span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-1">
            {channel.participants.slice(0, 3).map((p, i) => (
              <span
                key={i}
                className="flex size-5 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground ring-1 ring-card"
              >
                {p}
              </span>
            ))}
            {channel.participants.length > 3 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[9px] text-muted-foreground ring-1 ring-card">
                +{channel.participants.length - 3}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Users className="size-3" />
            {channel.participants.length}
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          {channel.taskCount > 0 && (
            <span>{channel.taskCount} tarefa{channel.taskCount > 1 ? "s" : ""}</span>
          )}
          <div className="flex items-center gap-1">
            <Clock className="size-3" />
            {channel.lastActivity}
          </div>
        </div>
      </div>
    </Link>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function ChannelsPage() {
  const [filter, setFilter] = React.useState<Channel["type"] | "all">("all")

  const filtered = CHANNELS.filter((c) => filter === "all" || c.type === filter)

  const filters: { key: Channel["type"] | "all"; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "credit", label: "Crédito" },
    { key: "repasse", label: "Repasse" },
    { key: "liquidity", label: "Liquidez" },
    { key: "internal", label: "Interno" },
    { key: "ai", label: "IA" },
  ]

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <Hash className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Channels</span>
          <span className="text-xs text-muted-foreground">({CHANNELS.length})</span>
        </div>
        <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
          <Plus className="size-3.5" />
          Criar canal
        </button>
      </header>

      {/* Filter bar */}
      <div className="flex shrink-0 items-center gap-1 border-b border-border px-6 py-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              filter === f.key
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Kanban board */}
      <div className="flex flex-1 gap-4 overflow-x-auto p-6">
        {COLUMNS.map((col) => {
          const cards = filtered.filter((c) => c.status === col.key)
          return (
            <div key={col.key} className="flex w-[280px] shrink-0 flex-col gap-3">
              {/* Column header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={cn("text-xs font-semibold", col.color)}>
                    {col.label}
                  </span>
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-muted px-1 text-[10px] font-medium text-muted-foreground">
                    {cards.length}
                  </span>
                </div>
                <button className="flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <Plus className="size-3.5" />
                </button>
              </div>

              {/* Cards */}
              <div className="flex flex-col gap-2">
                {cards.map((ch) => (
                  <ChannelCard key={ch.id} channel={ch} />
                ))}
                {cards.length === 0 && (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                    Nenhum canal
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
