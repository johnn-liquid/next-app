"use client"

import * as React from "react"
import {
  AlertCircle,
  Check,
  ChevronRight,
  Clock,
  GripVertical,
  Loader2,
  Maximize2,
  Minimize2,
  Paperclip,
  PencilLine,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Task list data
───────────────────────────────────────────────────────────────── */

type TaskStatus = "running" | "approval" | "done" | "error"

interface TaskItem {
  id: string
  title: string
  status: TaskStatus
  agent: string
  time: string
}

const RECENT_TASKS: TaskItem[] = [
  { id: "t1", title: "Análise — Construtora Horizonte", status: "approval", agent: "Jordan", time: "hoje" },
  { id: "t2", title: "Resumo de portfólio Q1 2026", status: "done", agent: "Jordan", time: "ontem" },
  { id: "t3", title: "Verificação KYC — João Alves", status: "done", agent: "Alex", time: "ontem" },
  { id: "t4", title: "Análise liquidez Canal #3", status: "running", agent: "Maya", time: "há 3h" },
  { id: "t5", title: "Compliance — SPE Rio Claro", status: "done", agent: "Alex", time: "seg" },
]

const STATUS_DOT: Record<TaskStatus, string> = {
  running: "bg-violet-400 animate-pulse",
  approval: "bg-amber-400",
  done: "bg-emerald-400",
  error: "bg-destructive",
}

/* ─────────────────────────────────────────────────────────────────
   Conversation data
───────────────────────────────────────────────────────────────── */

type MessageRole = "user" | "agent" | "system"

interface Message {
  id: string
  role: MessageRole
  content?: string
  timestamp: string
  agent?: string
  artifact?: ArtifactType
  approval?: ApprovalData
  policy?: PolicyEvent
}

interface ArtifactType {
  kind: "kpi"
  title: string
  kpis: { label: string; value: string; trend?: "up" | "down" | "neutral"; sub?: string }[]
}

interface ApprovalData {
  agent: string
  action: string
  policy: string
  context: string
  deadline: string
  status: "pending" | "approved" | "rejected"
}

interface PolicyEvent {
  name: string
  result: "passed" | "failed" | "requires_approval"
}

const MESSAGES: Message[] = [
  {
    id: "1",
    role: "user",
    content:
      "Faça uma análise de crédito para a Construtora Horizonte, CNPJ 12.345.678/0001-90. Eles solicitam R$\u00a03,4\u00a0M para um empreendimento residencial em São Paulo.",
    timestamp: "10:42",
  },
  {
    id: "2",
    role: "agent",
    agent: "Jordan",
    content:
      "Entendido. Iniciando análise de crédito para Construtora Horizonte. Consultando bureau de crédito e validando registros CNPJ…",
    timestamp: "10:42",
  },
  {
    id: "3",
    role: "system",
    policy: { name: "Análise de crédito acima de R$\u00a01\u00a0M", result: "passed" },
    timestamp: "10:43",
  },
  {
    id: "4",
    role: "agent",
    agent: "Jordan",
    content:
      "Análise concluída. Score de crédito acima do limiar de aprovação automática. Risco classificado como baixo dado o histórico de pagamento e exposição atual.",
    timestamp: "10:44",
    artifact: {
      kind: "kpi",
      title: "Análise de Crédito — Construtora Horizonte",
      kpis: [
        { label: "Score Serasa", value: "724", trend: "up", sub: "Acima do limiar (680)" },
        { label: "Classificação de risco", value: "Baixo", sub: "Verificado por Liquid" },
        { label: "Exposição total", value: "R$\u00a08,1\u00a0M", sub: "Incluindo op. em aberto" },
        { label: "Inadimplência (24m)", value: "0", trend: "up", sub: "Sem ocorrências" },
      ],
    },
  },
  {
    id: "5",
    role: "system",
    policy: { name: "Aprovação humana para operações acima de R$\u00a03\u00a0M", result: "requires_approval" },
    timestamp: "10:44",
  },
  {
    id: "6",
    role: "agent",
    agent: "Jordan",
    content: "A política de aprovação requer autorização humana para operações acima de R$\u00a03\u00a0M. Aguardando sua revisão.",
    timestamp: "10:44",
    approval: {
      agent: "Jordan (CFO)",
      action:
        "Aprovar a operação de crédito de R$\u00a03,4\u00a0M para Construtora Horizonte, CNPJ 12.345.678/0001-90, empreendimento residencial em São Paulo.",
      policy: "Aprovação humana — Operações acima de R$ 3M",
      context: "Score 724 · Risco Baixo · Histórico limpo",
      deadline: "Hoje às 18:00",
      status: "pending",
    },
  },
]

/* ─────────────────────────────────────────────────────────────────
   TaskListPanel
───────────────────────────────────────────────────────────────── */

function TaskListPanel({
  selectedId,
  onSelect,
  onNew,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  onNew: () => void
}) {
  return (
    <div className="flex w-56 shrink-0 flex-col border-r border-border bg-background overflow-hidden">
      {/* Header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="text-sm font-medium text-foreground">Tasks</span>
        <button
          onClick={onNew}
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Nova Tarefa"
        >
          <Plus className="size-4" />
        </button>
      </div>

      {/* New Task button */}
      <div className="shrink-0 px-3 py-2">
        <button
          onClick={onNew}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
            selectedId === null
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <PencilLine className="size-4 shrink-0" />
          <span>Nova Tarefa</span>
        </button>
      </div>

      <div className="mx-3 border-t border-border" />

      {/* Task list */}
      <div className="flex-1 overflow-y-auto py-1.5">
        {RECENT_TASKS.map((task) => (
          <button
            key={task.id}
            onClick={() => onSelect(task.id)}
            className={cn(
              "flex w-full flex-col gap-0.5 px-3 py-2.5 text-left transition-colors",
              selectedId === task.id ? "bg-muted" : "hover:bg-muted/50",
            )}
          >
            <div className="flex items-center gap-2">
              <span className={cn("size-1.5 shrink-0 rounded-full", STATUS_DOT[task.status])} />
              <span className="flex-1 truncate text-xs font-medium text-foreground">{task.title}</span>
            </div>
            <div className="flex items-center gap-1.5 pl-3.5 text-[11px] text-muted-foreground">
              <span>{task.agent}</span>
              <span>·</span>
              <span>{task.time}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   NewTaskPrompt
───────────────────────────────────────────────────────────────── */

const SUGGESTIONS = [
  { icon: "📊", label: "Analisar crédito de uma empresa", prompt: "Faça uma análise de crédito para " },
  { icon: "📁", label: "Gerar relatório de portfólio", prompt: "Gere um relatório completo do portfólio ativo" },
  { icon: "🔒", label: "Verificar compliance de operação", prompt: "Verifique o compliance da operação " },
  { icon: "🔍", label: "Consultar status do portfólio", prompt: "Qual o status atual do portfólio e principais indicadores?" },
]

function NewTaskPrompt({ onStart }: { onStart: (taskId: string) => void }) {
  const [prompt, setPrompt] = React.useState("")
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)

  function handleSend() {
    if (!prompt.trim()) return
    onStart("t1")
  }

  function handleSuggestion(p: string) {
    setPrompt(p)
    textareaRef.current?.focus()
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 bg-background">
      <div className="w-full max-w-2xl space-y-6">
        {/* Heading */}
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-semibold text-foreground tracking-tight">Olá, Pedro</h2>
          <p className="text-sm text-muted-foreground">O que você precisa hoje?</p>
        </div>

        {/* Input container — Claude-style */}
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSend()
            }}
            placeholder="Descreva o que você precisa — ex: analisar crédito, gerar relatório, verificar compliance…"
            rows={3}
            className="w-full resize-none bg-transparent px-5 pt-4 pb-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            style={{ maxHeight: "200px" }}
          />
          <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
            <button className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground">
              <Paperclip className="size-3.5" />
              Anexar arquivo
            </button>
            <div className="flex items-center gap-2">
              <span className="hidden text-[10px] text-muted-foreground sm:block">
                <kbd className="rounded bg-muted px-1 py-0.5 font-mono">⌘ Enter</kbd>
              </span>
              <button
                onClick={handleSend}
                disabled={!prompt.trim()}
                className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity disabled:opacity-40 hover:bg-primary/80"
              >
                <Send className="size-3.5" />
                Enviar
              </button>
            </div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="grid grid-cols-2 gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              onClick={() => handleSuggestion(s.prompt)}
              className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground transition-colors hover:border-border/60 hover:bg-muted hover:text-foreground"
            >
              <span className="text-base leading-none">{s.icon}</span>
              <span className="truncate text-xs">{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ArtifactModal — expanded view with resize
───────────────────────────────────────────────────────────────── */

const EXTENDED_KPIS = [
  { label: "Score Serasa", value: "724", trend: "up", sub: "Acima do limiar (680)", badge: "Aprovado" },
  { label: "Score SPC", value: "718", trend: "up", sub: "Acima do limiar (660)", badge: "Aprovado" },
  { label: "Classificação de risco", value: "Baixo", sub: "Nível 1 de 5", badge: "OK" },
  { label: "Exposição total no SFN", value: "R$\u00a08,1\u00a0M", sub: "Incluindo operações em aberto", badge: null },
  { label: "Inadimplência (24m)", value: "0 ocorrências", trend: "up", sub: "Histórico limpo", badge: "OK" },
  { label: "Protestos ativos", value: "0", trend: "up", sub: "Nenhum protesto encontrado", badge: "OK" },
  { label: "Tempo de mercado", value: "8 anos", sub: "Fundada em 2018", badge: null },
  { label: "Faturamento anual", value: "R$\u00a024,3\u00a0M", sub: "Último balanço disponível", badge: null },
]

const BUREAU_RESULTS = [
  { bureau: "Serasa Experian", status: "OK", score: 724, consultedAt: "10:43 — há 2 min", latency: "1,2s" },
  { bureau: "SPC Brasil", status: "OK", score: 718, consultedAt: "10:43 — há 2 min", latency: "0,9s" },
  { bureau: "Receita Federal", status: "OK", score: null, consultedAt: "10:43 — há 2 min", latency: "2,1s" },
]

const RISK_FACTORS = [
  { factor: "Score de crédito acima do limiar mínimo", type: "positive" },
  { factor: "Histórico de pagamentos limpo nos últimos 24 meses", type: "positive" },
  { factor: "Nenhum protesto ou ação judicial ativa", type: "positive" },
  { factor: "Exposição total dentro do limite de concentração (15%)", type: "positive" },
  { factor: "Empreendimento residencial em área de alta demanda (SP)", type: "positive" },
  { factor: "Relação LTV estimada em 68% — dentro da política", type: "neutral" },
  { factor: "Empreendimento em fase inicial — risco de execução a monitorar", type: "warning" },
]

/* ─────────────────────────────────────────────────────────────────
   Shared artifact content
───────────────────────────────────────────────────────────────── */

function ArtifactContent() {
  return (
    <div className="space-y-6">
      {/* Extended KPI grid */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Indicadores de crédito
        </p>
        <div className="grid grid-cols-2 gap-2">
          {EXTENDED_KPIS.map((kpi) => (
            <div key={kpi.label} className="flex flex-col gap-1 rounded-lg border border-border bg-card px-3 py-2.5">
              <p className="text-[10px] text-muted-foreground leading-tight">{kpi.label}</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-bold text-card-foreground leading-tight">{kpi.value}</span>
                {kpi.trend === "up" && <span className="text-[10px] text-emerald-400">▲</span>}
              </div>
              {kpi.sub && <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>}
              {kpi.badge && (
                <span className="mt-0.5 w-fit rounded-sm bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-medium text-emerald-400">
                  {kpi.badge}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bureau results */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Resultados dos bureaus
        </p>
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 border-b border-border bg-muted/30 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            <span>Bureau</span>
            <span>Score</span>
            <span>Consultado</span>
            <span>Latência</span>
          </div>
          {BUREAU_RESULTS.map((b) => (
            <div
              key={b.bureau}
              className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-border px-4 py-3 last:border-0 text-sm"
            >
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span className="font-medium text-foreground">{b.bureau}</span>
              </div>
              <span className="tabular-nums text-card-foreground">{b.score ?? "—"}</span>
              <span className="text-xs text-muted-foreground">{b.consultedAt}</span>
              <span className="font-mono text-xs text-muted-foreground">{b.latency}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Risk factors */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Fatores de risco avaliados
        </p>
        <div className="space-y-1.5">
          {RISK_FACTORS.map((rf, i) => (
            <div
              key={i}
              className={cn(
                "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs",
                rf.type === "positive" && "border-emerald-400/20 bg-emerald-400/5 text-foreground",
                rf.type === "neutral" && "border-border bg-muted/30 text-foreground",
                rf.type === "warning" && "border-amber-400/20 bg-amber-400/5 text-foreground",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 size-3.5 shrink-0",
                  rf.type === "positive" && "text-emerald-400",
                  rf.type === "neutral" && "text-muted-foreground",
                  rf.type === "warning" && "text-amber-400",
                )}
              >
                {rf.type === "positive" ? "✓" : rf.type === "warning" ? "!" : "·"}
              </span>
              {rf.factor}
            </div>
          ))}
        </div>
      </div>

      {/* Recommendation */}
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
        <p className="mb-1.5 text-xs font-semibold text-foreground">Recomendação do agente</p>
        <p className="text-sm leading-relaxed text-foreground">
          Com base na análise completa dos bureaus e nas políticas vigentes, a operação apresenta{" "}
          <strong>risco baixo</strong> e score acima do limiar mínimo. Recomenda-se a{" "}
          <strong>aprovação da operação</strong>, sujeita à autorização humana conforme política de
          aprovação para valores acima de R$&nbsp;3&nbsp;M. O acompanhamento mensal do empreendimento
          é indicado dada a fase inicial de construção.
        </p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ArtifactSidePanel — inline split view
───────────────────────────────────────────────────────────────── */

function ArtifactSidePanel({
  artifact,
  onClose,
  onFullscreen,
}: {
  artifact: ArtifactType
  onClose: () => void
  onFullscreen: () => void
}) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-background">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-card px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className="size-4 shrink-0 text-violet-400" />
          <span className="truncate text-sm font-semibold text-card-foreground">{artifact.title}</span>
          <span className="shrink-0 rounded-sm bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-400">
            Análise de Crédito
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onFullscreen}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Tela cheia"
          >
            <Maximize2 className="size-4" />
          </button>
          <button
            onClick={onClose}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        <ArtifactContent />
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ArtifactModal — fullscreen overlay
───────────────────────────────────────────────────────────────── */

function ArtifactModal({
  artifact,
  onClose,
}: {
  artifact: ArtifactType
  onClose: () => void
}) {
  React.useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-5xl max-h-[90vh] flex-col rounded-2xl border border-border bg-background shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-violet-400" />
            <span className="text-sm font-semibold text-card-foreground">{artifact.title}</span>
            <span className="rounded-sm bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-400">
              Análise de Crédito
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Minimize2 className="size-4" />
            </button>
            <button
              onClick={onClose}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Extended KPI grid — 4 cols in modal */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Indicadores de crédito
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {EXTENDED_KPIS.map((kpi) => (
                <div key={kpi.label} className="flex flex-col gap-1 rounded-lg border border-border bg-card px-3 py-2.5">
                  <p className="text-[10px] text-muted-foreground leading-tight">{kpi.label}</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-card-foreground leading-tight">{kpi.value}</span>
                    {kpi.trend === "up" && <span className="text-[10px] text-emerald-400">▲</span>}
                  </div>
                  {kpi.sub && <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>}
                  {kpi.badge && (
                    <span className="mt-0.5 w-fit rounded-sm bg-emerald-400/10 px-1.5 py-0.5 text-[9px] font-medium text-emerald-400">
                      {kpi.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bureau results */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Resultados dos bureaus
            </p>
            <div className="overflow-hidden rounded-lg border border-border">
              <div className="grid grid-cols-[1fr_auto_auto_auto] gap-4 border-b border-border bg-muted/30 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span>Bureau</span>
                <span>Score</span>
                <span>Consultado</span>
                <span>Latência</span>
              </div>
              {BUREAU_RESULTS.map((b) => (
                <div
                  key={b.bureau}
                  className="grid grid-cols-[1fr_auto_auto_auto] items-center gap-4 border-b border-border px-4 py-3 last:border-0 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    <span className="font-medium text-foreground">{b.bureau}</span>
                  </div>
                  <span className="tabular-nums text-card-foreground">
                    {b.score ?? "—"}
                  </span>
                  <span className="text-xs text-muted-foreground">{b.consultedAt}</span>
                  <span className="font-mono text-xs text-muted-foreground">{b.latency}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Risk factors */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Fatores de risco avaliados
            </p>
            <div className="space-y-1.5">
              {RISK_FACTORS.map((rf, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-xs",
                    rf.type === "positive" && "border-emerald-400/20 bg-emerald-400/5 text-foreground",
                    rf.type === "neutral" && "border-border bg-muted/30 text-foreground",
                    rf.type === "warning" && "border-amber-400/20 bg-amber-400/5 text-foreground",
                  )}
                >
                  <span className={cn(
                    "mt-0.5 size-3.5 shrink-0",
                    rf.type === "positive" && "text-emerald-400",
                    rf.type === "neutral" && "text-muted-foreground",
                    rf.type === "warning" && "text-amber-400",
                  )}>
                    {rf.type === "positive" ? "✓" : rf.type === "warning" ? "!" : "·"}
                  </span>
                  {rf.factor}
                </div>
              ))}
            </div>
          </div>

          {/* Recommendation */}
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
            <p className="mb-1.5 text-xs font-semibold text-foreground">Recomendação do agente</p>
            <p className="text-sm leading-relaxed text-foreground">
              Com base na análise completa dos bureaus e nas políticas vigentes, a operação apresenta{" "}
              <strong>risco baixo</strong> e score acima do limiar mínimo. Recomenda-se a{" "}
              <strong>aprovação da operação</strong>, sujeita à autorização humana conforme política de
              aprovação para valores acima de R$\u00a03\u00a0M. O acompanhamento mensal do empreendimento
              é indicado dada a fase inicial de construção.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Chat sub-components
───────────────────────────────────────────────────────────────── */

function PolicyBadge({ event }: { event: PolicyEvent }) {
  const config = {
    passed: { color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", icon: Check, label: "Passou" },
    failed: { color: "text-destructive bg-destructive/10 border-destructive/20", icon: X, label: "Falhou" },
    requires_approval: {
      color: "text-amber-400 bg-amber-400/10 border-amber-400/20",
      icon: AlertCircle,
      label: "Requer aprovação",
    },
  }[event.result]
  const Icon = config.icon

  return (
    <div className="flex items-center justify-center py-1">
      <div className={cn("flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs", config.color)}>
        <Icon className="size-3.5 shrink-0" />
        <span>
          <strong>Política avaliada:</strong> {event.name} — <strong>{config.label}</strong>
        </span>
      </div>
    </div>
  )
}

function KpiArtifact({
  artifact,
  onExpand,
}: {
  artifact: ArtifactType
  onExpand?: () => void
}) {
  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-violet-400" />
          <span className="text-xs font-medium text-card-foreground">{artifact.title}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="rounded-sm bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-400">
            Análise de Crédito
          </span>
          <button
            onClick={onExpand}
            title="Expandir artefato"
            className="flex size-5 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
          >
            <Maximize2 className="size-3" />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-px bg-border">
        {artifact.kpis.map((kpi) => (
          <div key={kpi.label} className="bg-card px-3 py-2.5">
            <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-card-foreground">{kpi.value}</span>
              {kpi.trend === "up" && <span className="text-[10px] text-emerald-400">▲</span>}
            </div>
            {kpi.sub && <p className="mt-0.5 text-[10px] text-muted-foreground">{kpi.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}

function ApprovalCard({
  approval,
  onApprove,
  onReject,
}: {
  approval: ApprovalData
  onApprove: () => void
  onReject: () => void
}) {
  return (
    <div
      className={cn(
        "mt-2 overflow-hidden rounded-lg border",
        approval.status === "approved" && "border-emerald-400/30 bg-emerald-400/5",
        approval.status === "rejected" && "border-destructive/30 bg-destructive/5",
        approval.status === "pending" && "border-amber-400/30 bg-amber-400/5",
      )}
    >
      <div className="flex items-center justify-between border-b border-border/50 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <AlertCircle
            className={cn(
              "size-3.5",
              approval.status === "pending"
                ? "text-amber-400"
                : approval.status === "approved"
                  ? "text-emerald-400"
                  : "text-destructive",
            )}
          />
          <span className="text-xs font-semibold text-foreground">Aprovação Necessária</span>
        </div>
        <span
          className={cn(
            "rounded-sm px-1.5 py-0.5 text-[10px] font-medium",
            approval.status === "pending" && "bg-amber-400/15 text-amber-400",
            approval.status === "approved" && "bg-emerald-400/15 text-emerald-400",
            approval.status === "rejected" && "bg-destructive/15 text-destructive",
          )}
        >
          {approval.status === "pending" ? "Pendente" : approval.status === "approved" ? "Aprovado" : "Rejeitado"}
        </span>
      </div>
      <div className="space-y-2 p-3">
        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          <span className="text-muted-foreground">Agente</span>
          <span className="text-foreground">{approval.agent}</span>
          <span className="text-muted-foreground">Ação</span>
          <span className="text-foreground">{approval.action}</span>
          <span className="text-muted-foreground">Política</span>
          <span className="text-foreground">{approval.policy}</span>
          <span className="text-muted-foreground">Contexto</span>
          <span className="text-foreground">{approval.context}</span>
          <span className="text-muted-foreground">Prazo</span>
          <span className="flex items-center gap-1 text-foreground">
            <Clock className="size-3 text-amber-400" />
            {approval.deadline}
          </span>
        </div>
        {approval.status === "pending" && (
          <div className="flex gap-2 pt-1">
            <button
              onClick={onApprove}
              className="flex-1 rounded-md bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-500/30"
            >
              Aprovar
            </button>
            <button
              onClick={onReject}
              className="flex-1 rounded-md bg-destructive/15 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/25"
            >
              Rejeitar
            </button>
            <button className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              Solicitar mudanças
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ContextPanel
───────────────────────────────────────────────────────────────── */

const TIMELINE = [
  { time: "10:42", actor: "Pedro Maia", event: "Tarefa criada" },
  { time: "10:42", actor: "Jordan", event: "Iniciou análise de crédito" },
  { time: "10:43", actor: "Sistema", event: "Política avaliada: Aprovada automaticamente" },
  { time: "10:43", actor: "Jordan", event: "Consultou Serasa: score 724 retornado" },
  { time: "10:44", actor: "Jordan", event: "Artefato gerado: Análise de Crédito" },
  { time: "10:44", actor: "Sistema", event: "Política acionada: Requer aprovação humana" },
  { time: "10:44", actor: "Jordan", event: "Aprovação solicitada" },
]

function ContextPanel({ approvalStatus }: { approvalStatus: "pending" | "approved" | "rejected" }) {
  const [tab, setTab] = React.useState<"info" | "related" | "timeline">("info")

  return (
    <div className="flex w-72 shrink-0 flex-col border-l border-border bg-background">
      <div className="flex shrink-0 border-b border-border">
        {(["info", "related", "timeline"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 py-2.5 text-xs font-medium capitalize transition-colors",
              tab === t ? "border-b-2 border-primary text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t === "info" ? "Info" : t === "related" ? "Related" : "Timeline"}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {tab === "info" && (
          <div className="space-y-4 text-xs">
            <div>
              <p className="text-sm font-medium text-foreground">Análise — Construtora Horizonte</p>
              <p className="mt-0.5 text-muted-foreground">Análise de crédito · R$ 3,4M</p>
            </div>
            <div className="space-y-2">
              {[
                [
                  "Status",
                  approvalStatus === "pending"
                    ? "Aguardando aprovação"
                    : approvalStatus === "approved"
                      ? "Aprovado"
                      : "Rejeitado",
                ],
                ["Responsável", "Jordan (CFO)"],
                ["Criado por", "Pedro Maia"],
                ["Criado em", "Hoje às 10:42"],
                ["Canal", "# operations"],
                ["Tags", "crédito · residencial · SP"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-start gap-2">
                  <span className="w-20 shrink-0 text-muted-foreground">{k}</span>
                  <span
                    className={cn(
                      "text-foreground",
                      k === "Status" && approvalStatus === "pending" && "text-amber-400",
                      k === "Status" && approvalStatus === "approved" && "text-emerald-400",
                    )}
                  >
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "related" && (
          <div className="space-y-3 text-xs">
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Canal</p>
              <div className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
                <span className="size-1.5 rounded-full bg-amber-400" />
                <span className="text-foreground"># operations</span>
                <ChevronRight className="ml-auto size-3 text-muted-foreground" />
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Artefatos gerados
              </p>
              <div className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
                <Sparkles className="size-3.5 text-violet-400" />
                <span className="text-foreground">Análise de Crédito</span>
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Políticas avaliadas
              </p>
              <div className="space-y-1">
                <div className="flex items-center gap-2 rounded-md bg-muted px-2 py-1.5">
                  <Check className="size-3.5 text-emerald-400" />
                  <span className="text-foreground">Análise acima de R$1M</span>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-amber-400/20 bg-amber-400/10 px-2 py-1.5">
                  <AlertCircle className="size-3.5 text-amber-400" />
                  <span className="text-foreground">Aprovação humana &gt; R$3M</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "timeline" && (
          <div className="space-y-0">
            {TIMELINE.map((e, i) => (
              <div key={i} className="flex gap-3 pb-3">
                <div className="flex flex-col items-center gap-1">
                  <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-border" />
                  {i < TIMELINE.length - 1 && <span className="w-px flex-1 bg-border" />}
                </div>
                <div className="pb-1">
                  <p className="text-xs text-foreground">{e.event}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {e.actor} · {e.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ChatView
───────────────────────────────────────────────────────────────── */

function ChatView({ taskTitle }: { taskTitle: string }) {
  const [input, setInput] = React.useState("")
  const [messages, setMessages] = React.useState(MESSAGES)
  const [isTyping, setIsTyping] = React.useState(false)
  const [splitArtifact, setSplitArtifact] = React.useState<ArtifactType | null>(null)
  const [fullscreenArtifact, setFullscreenArtifact] = React.useState<ArtifactType | null>(null)
  const [chatFlex, setChatFlex] = React.useState(52)
  const splitContainerRef = React.useRef<HTMLDivElement>(null)
  const isDragging = React.useRef(false)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const approvalStatus = messages.find((m) => m.approval)?.approval?.status ?? "pending"

  function handleApprove(msgId: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId && m.approval ? { ...m, approval: { ...m.approval, status: "approved" } } : m)),
    )
  }

  function handleReject(msgId: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId && m.approval ? { ...m, approval: { ...m.approval, status: "rejected" } } : m)),
    )
  }

  function onDividerMouseDown(e: React.MouseEvent) {
    e.preventDefault()
    isDragging.current = true
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"

    function onMouseMove(ev: MouseEvent) {
      if (!isDragging.current || !splitContainerRef.current) return
      const rect = splitContainerRef.current.getBoundingClientRect()
      const pct = ((ev.clientX - rect.left) / rect.width) * 100
      setChatFlex(Math.min(75, Math.max(25, pct)))
    }

    function onMouseUp() {
      isDragging.current = false
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      document.removeEventListener("mousemove", onMouseMove)
      document.removeEventListener("mouseup", onMouseUp)
    }

    document.addEventListener("mousemove", onMouseMove)
    document.addEventListener("mouseup", onMouseUp)
  }

  function handleSend() {
    if (!input.trim()) return
    const userMsg: Message = {
      id: String(Date.now()),
      role: "user",
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    }
    setMessages((p) => [...p, userMsg])
    setInput("")
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      setMessages((p) => [
        ...p,
        {
          id: String(Date.now() + 1),
          role: "agent" as const,
          agent: "Jordan",
          content: "Entendido. Processando sua solicitação…",
          timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        },
      ])
    }, 2000)
  }

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Split container: chat + optional artifact panel */}
      <div ref={splitContainerRef} className="flex flex-1 overflow-hidden">
        {/* Chat column */}
        <div
          className="flex flex-col overflow-hidden"
          style={{ width: splitArtifact ? `${chatFlex}%` : "100%", minWidth: 280 }}
        >
        {/* Header */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-medium text-foreground">{taskTitle}</span>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium",
                approvalStatus === "pending" && "bg-amber-400/15 text-amber-400",
                approvalStatus === "approved" && "bg-emerald-400/15 text-emerald-400",
                approvalStatus === "rejected" && "bg-destructive/15 text-destructive",
              )}
            >
              {approvalStatus === "pending"
                ? "Aguardando aprovação"
                : approvalStatus === "approved"
                  ? "Aprovado"
                  : "Rejeitado"}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-muted-foreground">Jordan · R$ 3,4M</span>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 px-4 py-4">
          <div className="text-center">
            <span className="rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">Hoje</span>
          </div>

          {messages.map((msg) => (
            <div key={msg.id}>
              {msg.role === "system" && msg.policy && <PolicyBadge event={msg.policy} />}

              {msg.role === "user" && (
                <div className="flex justify-end">
                  <div className="max-w-[70%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5">
                    <p className="text-sm text-primary-foreground">{msg.content}</p>
                    <p className="mt-1 text-right text-[10px] text-primary-foreground/60">{msg.timestamp}</p>
                  </div>
                </div>
              )}

              {msg.role === "agent" && (
                <div className="flex gap-3">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-400/15 text-[11px] font-semibold text-violet-400">
                    {msg.agent?.[0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-xs font-medium text-muted-foreground">
                      {msg.agent}
                      <span className="ml-2 font-normal">{msg.timestamp}</span>
                    </p>
                    {msg.content && <p className="text-sm leading-relaxed text-foreground">{msg.content}</p>}
                    {msg.artifact && (
                      <KpiArtifact
                        artifact={msg.artifact}
                        onExpand={() => setSplitArtifact(msg.artifact!)}
                      />
                    )}
                    {msg.approval && (
                      <ApprovalCard
                        approval={msg.approval}
                        onApprove={() => handleApprove(msg.id)}
                        onReject={() => handleReject(msg.id)}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-400/15 text-[11px] font-semibold text-violet-400">
                J
              </span>
              <div className="flex items-center gap-1.5 rounded-2xl bg-card px-3 py-2.5">
                <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Jordan está processando…</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input — fixed alignment with bottom toolbar */}
        <div className="shrink-0 border-t border-border p-3">
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSend()
              }}
              placeholder="Envie uma mensagem ou use / para invocar um skill…"
              rows={2}
              className="w-full resize-none bg-transparent px-4 pt-3 pb-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              style={{ maxHeight: "120px" }}
            />
            <div className="flex items-center justify-between border-t border-border px-3 py-2">
              <button className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground">
                <Paperclip className="size-4" />
              </button>
              <div className="flex items-center gap-2">
                <span className="hidden text-[10px] text-muted-foreground sm:block">
                  <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">⌘ Enter</kbd>
                </span>
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
                >
                  <Send className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
        </div>{/* end chat column */}

        {/* Resize divider */}
        {splitArtifact && (
          <div
            onMouseDown={onDividerMouseDown}
            className="relative flex w-1.5 shrink-0 cursor-col-resize flex-col items-center justify-center bg-border transition-colors hover:bg-primary/50 active:bg-primary/70 group"
          >
            <GripVertical className="size-3.5 text-muted-foreground/40 group-hover:text-primary/70 transition-colors" />
          </div>
        )}

        {/* Artifact side panel */}
        {splitArtifact && (
          <div className="flex overflow-hidden" style={{ flex: 1, minWidth: 280 }}>
            <ArtifactSidePanel
              artifact={splitArtifact}
              onClose={() => setSplitArtifact(null)}
              onFullscreen={() => setFullscreenArtifact(splitArtifact)}
            />
          </div>
        )}
      </div>{/* end split container */}

      {/* Context panel — hidden when artifact split is open */}
      {!splitArtifact && <ContextPanel approvalStatus={approvalStatus} />}

      {/* Fullscreen artifact modal (triggered from side panel) */}
      {fullscreenArtifact && (
        <ArtifactModal artifact={fullscreenArtifact} onClose={() => setFullscreenArtifact(null)} />
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function TasksPage() {
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null)

  const selectedTask = selectedTaskId ? RECENT_TASKS.find((t) => t.id === selectedTaskId) : null

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Task list */}
      <TaskListPanel
        selectedId={selectedTaskId}
        onSelect={setSelectedTaskId}
        onNew={() => setSelectedTaskId(null)}
      />

      {/* Right: content */}
      {selectedTaskId === null ? (
        <NewTaskPrompt onStart={setSelectedTaskId} />
      ) : (
        <ChatView taskTitle={selectedTask?.title ?? "Tarefa"} />
      )}
    </div>
  )
}
