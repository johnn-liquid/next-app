"use client"

import * as React from "react"
import {
  Clock,
  Edit2,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type RoutineStatus = "active" | "paused" | "error"

interface Routine {
  id: string
  name: string
  description: string
  trigger: string
  agent: string
  status: RoutineStatus
  lastRun: string
  nextRun: string
  runCount: number
  skill: string
}

const ROUTINES: Routine[] = [
  {
    id: "r1",
    name: "Monitoramento diário de portfólio",
    description: "Verifica o status de todas as operações ativas e sinaliza anomalias ou atrasos de SLA.",
    trigger: "Diário às 08:00",
    agent: "Sam",
    status: "active",
    lastRun: "Hoje às 08:00",
    nextRun: "Amanhã às 08:00",
    runCount: 42,
    skill: "Monitoramento de portfólio",
  },
  {
    id: "r2",
    name: "Alerta de limiar de liquidez",
    description: "Dispara quando qualquer ativo no portfólio atinge 90% do limiar de liquidez definido.",
    trigger: "Em tempo real (evento)",
    agent: "Alex",
    status: "active",
    lastRun: "Hoje às 10:44",
    nextRun: "Ao próximo evento",
    runCount: 8,
    skill: "Monitoramento de liquidez",
  },
  {
    id: "r3",
    name: "Consolidação semanal de crédito",
    description: "Gera relatório consolidado de análises de crédito da semana com métricas e tendências.",
    trigger: "Toda sexta às 17:00",
    agent: "Jordan",
    status: "active",
    lastRun: "Sex 11/04 às 17:00",
    nextRun: "Sex 18/04 às 17:00",
    runCount: 12,
    skill: "Geração de relatórios",
  },
  {
    id: "r4",
    name: "Sincronização de bureau",
    description: "Atualiza os dados de bureau de crédito para todos os CNPJs com operações em aberto.",
    trigger: "Segunda e quinta às 06:00",
    agent: "Jordan",
    status: "paused",
    lastRun: "Qui 10/04 às 06:00",
    nextRun: "Pausado",
    runCount: 28,
    skill: "Consulta de bureau",
  },
  {
    id: "r5",
    name: "Relatório de saúde do sistema",
    description: "Testa conectores, verifica latências e gera alerta se algum SLA de integração for violado.",
    trigger: "A cada 6 horas",
    agent: "Maya",
    status: "error",
    lastRun: "Hoje às 06:00",
    nextRun: "Hoje às 12:00",
    runCount: 156,
    skill: "Monitoramento de sistema",
  },
]

const STATUS_CONFIG: Record<RoutineStatus, { label: string; dot: string; text: string }> = {
  active: { label: "Ativa", dot: "bg-emerald-400", text: "text-emerald-400" },
  paused: { label: "Pausada", dot: "bg-amber-400", text: "text-amber-400" },
  error: { label: "Erro", dot: "bg-destructive", text: "text-destructive" },
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function RoutinesPage() {
  const [routines, setRoutines] = React.useState(ROUTINES)

  function toggleStatus(id: string) {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "active" ? "paused" : "active" }
          : r,
      ),
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <RefreshCw className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Routines</span>
          <span className="rounded-sm bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
            Beta
          </span>
        </div>
        <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
          <Plus className="size-3.5" />
          Nova rotina
        </button>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-3 divide-x divide-border border-b border-border shrink-0">
        {[
          { label: "Ativas", value: routines.filter((r) => r.status === "active").length, color: "text-emerald-400" },
          { label: "Execuções hoje", value: 3, color: "text-foreground" },
          { label: "Com erro", value: routines.filter((r) => r.status === "error").length, color: "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="px-6 py-3">
            <p className="text-[11px] text-muted-foreground">{s.label}</p>
            <p className={cn("text-xl font-bold", s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto divide-y divide-border">
        {routines.map((routine) => {
          const cfg = STATUS_CONFIG[routine.status]
          return (
            <div key={routine.id} className="flex items-start gap-4 px-6 py-4 hover:bg-muted/20 transition-colors">
              {/* Status dot */}
              <div className="mt-1 flex shrink-0 flex-col items-center gap-1">
                <span className={cn("size-2 rounded-full", cfg.dot)} />
              </div>

              {/* Content */}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-foreground">{routine.name}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <span className={cn("text-[11px] font-medium", cfg.text)}>{cfg.label}</span>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">{routine.description}</p>

                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="size-3" />
                    {routine.trigger}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="flex size-4 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground">
                      {routine.agent[0]}
                    </span>
                    {routine.agent}
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="size-3" />
                    {routine.skill}
                  </div>
                  <span>·</span>
                  <span>Última: {routine.lastRun}</span>
                  <span>·</span>
                  <span>Próxima: {routine.nextRun}</span>
                  <span>·</span>
                  <span>{routine.runCount}×</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 items-center gap-1">
                <button
                  onClick={() => toggleStatus(routine.id)}
                  className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label={routine.status === "active" ? "Pausar" : "Ativar"}
                >
                  {routine.status === "active" ? (
                    <Pause className="size-3.5" />
                  ) : (
                    <Play className="size-3.5" />
                  )}
                </button>
                <button className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                  <Edit2 className="size-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
