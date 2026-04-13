"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import {
  AlertCircle,
  Bot,
  Check,
  Clock,
  Hash,
  Loader2,
  MoreHorizontal,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  Users,
  X,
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
  unread?: number
}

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
    unread: 2,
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
    unread: 1,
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

const STATUS_DOT: Record<ChannelStatus, string> = {
  pending: "bg-muted-foreground",
  active: "bg-emerald-400",
  awaiting_approval: "bg-amber-400 animate-pulse",
  closed: "bg-muted-foreground/40",
}

/* ─────────────────────────────────────────────────────────────────
   Channel conversation data
───────────────────────────────────────────────────────────────── */

type MsgRole = "user" | "agent" | "system"

interface CMsg {
  id: string
  role: MsgRole
  content?: string
  agent?: string
  agentRole?: string
  timestamp: string
  artifact?: {
    kind: "kpi"
    title: string
    items: { label: string; value: string; sub?: string }[]
  }
  approval?: {
    action: string
    context: string
    deadline: string
    status: "pending" | "approved" | "rejected"
  }
  policy?: {
    name: string
    result: "passed" | "requires_approval" | "failed"
  }
}

const CHANNEL_MESSAGES: Record<string, CMsg[]> = {
  "ch-001": [
    {
      id: "1",
      role: "user",
      content: "Jordan, precisamos de uma análise completa para a Construtora Horizonte. CNPJ 12.345.678/0001-90, solicitam R$ 3,4M para empreendimento residencial em SP.",
      timestamp: "10:42",
    },
    {
      id: "2",
      role: "agent",
      agent: "Jordan",
      agentRole: "CFO",
      content: "Iniciando análise de crédito. Consultando Serasa, SPC e Receita Federal simultaneamente…",
      timestamp: "10:42",
    },
    {
      id: "3",
      role: "system",
      policy: { name: "Análise de crédito acima de R$ 1M", result: "passed" },
      timestamp: "10:43",
    },
    {
      id: "4",
      role: "agent",
      agent: "Jordan",
      agentRole: "CFO",
      content: "Bureaus consultados. Resultado consolidado abaixo — score acima do limiar mínimo, risco classificado como baixo.",
      timestamp: "10:44",
      artifact: {
        kind: "kpi",
        title: "Análise de Crédito — Construtora Horizonte",
        items: [
          { label: "Score Serasa", value: "724", sub: "Acima do limiar (680)" },
          { label: "Score SPC", value: "718", sub: "Acima do limiar (660)" },
          { label: "Risco", value: "Baixo", sub: "Nível 1 de 5" },
          { label: "Exposição SFN", value: "R$ 8,1M", sub: "Incluindo op. em aberto" },
        ],
      },
    },
    {
      id: "5",
      role: "system",
      policy: { name: "Aprovação humana — operações acima de R$ 3M", result: "requires_approval" },
      timestamp: "10:44",
    },
    {
      id: "6",
      role: "agent",
      agent: "Jordan",
      agentRole: "CFO",
      content: "Operação requer autorização humana por exceder o limite automático de R$ 3M. Aguardando revisão.",
      timestamp: "10:44",
      approval: {
        action: "Aprovar crédito de R$ 3,4M para Construtora Horizonte — empreendimento residencial SP",
        context: "Score 724 · Risco Baixo · Histórico limpo 24m",
        deadline: "Hoje às 18:00",
        status: "pending",
      },
    },
  ],
  "ch-002": [
    {
      id: "1",
      role: "user",
      content: "Alex, pode gerar o relatório de repasse da Incorporadora Boa Vista para o fechamento do trimestre?",
      timestamp: "09:15",
    },
    {
      id: "2",
      role: "agent",
      agent: "Alex",
      agentRole: "CEO",
      content: "Consolidando dados do repasse Boa Vista. 7 tarefas concluídas, R$ 7,1M em operações. Relatório pronto em instantes.",
      timestamp: "09:16",
    },
    {
      id: "3",
      role: "agent",
      agent: "Alex",
      agentRole: "CEO",
      content: "Relatório gerado. Todas as métricas dentro dos parâmetros. LTV médio de 62%, inadimplência zero no período.",
      timestamp: "09:18",
      artifact: {
        kind: "kpi",
        title: "Repasse — Incorporadora Boa Vista",
        items: [
          { label: "Volume total", value: "R$ 7,1M", sub: "Q1 2026" },
          { label: "LTV médio", value: "62%", sub: "Dentro da política" },
          { label: "Inadimplência", value: "0%", sub: "Histórico limpo" },
          { label: "Prazo médio", value: "18 meses", sub: "Conforme contrato" },
        ],
      },
    },
  ],
  "ch-005": [
    {
      id: "1",
      role: "agent",
      agent: "Sam",
      agentRole: "Ops",
      content: "Monitoramento de liquidez FII Patrimonial iniciado. Detectando variação de +2,3% no índice de cobertura.",
      timestamp: "08:00",
    },
    {
      id: "2",
      role: "user",
      content: "Sam, gere um alerta se o índice cair abaixo de 1,2.",
      timestamp: "08:10",
    },
    {
      id: "3",
      role: "agent",
      agent: "Sam",
      agentRole: "Ops",
      content: "Alerta configurado. Limiar definido em 1,2. Monitoramento contínuo ativo — próxima verificação em 15 min.",
      timestamp: "08:10",
    },
  ],
}

const FALLBACK_MESSAGES: CMsg[] = [
  {
    id: "1",
    role: "system",
    policy: { name: "Canal criado", result: "passed" },
    timestamp: "hoje",
  },
  {
    id: "2",
    role: "agent",
    agent: "Alex",
    agentRole: "CEO",
    content: "Canal pronto. Posso ajudar com análises, relatórios e monitoramento desta operação.",
    timestamp: "hoje",
  },
]

/* ─────────────────────────────────────────────────────────────────
   ChannelListPanel
───────────────────────────────────────────────────────────────── */

function ChannelListPanel({
  channels,
  selectedId,
  onSelect,
}: {
  channels: Channel[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  const [filter, setFilter] = React.useState<Channel["type"] | "all">("all")

  const filtered = channels.filter((c) => filter === "all" || c.type === filter)

  const filters: { key: Channel["type"] | "all"; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "credit", label: "Crédito" },
    { key: "repasse", label: "Repasse" },
    { key: "liquidity", label: "Liquidez" },
    { key: "ai", label: "IA" },
    { key: "internal", label: "Interno" },
  ]

  return (
    <div className="flex w-64 shrink-0 flex-col border-r border-border bg-background overflow-hidden">
      {/* Header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Hash className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Channels</span>
        </div>
        <button className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
          <Plus className="size-4" />
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex shrink-0 flex-wrap gap-1 border-b border-border px-3 py-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
              filter === f.key
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Channel list */}
      <div className="flex-1 overflow-y-auto py-1">
        {filtered.map((ch) => (
          <button
            key={ch.id}
            onClick={() => onSelect(ch.id)}
            className={cn(
              "flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors",
              selectedId === ch.id ? "bg-muted" : "hover:bg-muted/50",
            )}
          >
            <span className={cn("size-1.5 shrink-0 rounded-full", STATUS_DOT[ch.status])} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                {ch.isAI ? (
                  <Sparkles className="size-3 shrink-0 text-violet-400" />
                ) : (
                  <Hash className="size-3 shrink-0 text-muted-foreground/60" />
                )}
                <span className="truncate text-xs font-medium text-foreground">{ch.name}</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={cn("rounded-sm px-1 py-px text-[9px] font-medium", TYPE_COLORS[ch.type])}>
                  {TYPE_LABELS[ch.type]}
                </span>
                {ch.value && (
                  <span className="text-[10px] text-muted-foreground tabular-nums">{ch.value}</span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-[10px] text-muted-foreground">{ch.lastActivity}</span>
              {ch.unread && ch.unread > 0 ? (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-primary-foreground">
                  {ch.unread}
                </span>
              ) : null}
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-border p-2">
        <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Plus className="size-3.5 shrink-0" />
          Novo canal
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   PolicyBadge
───────────────────────────────────────────────────────────────── */

function PolicyBadge({ policy }: { policy: NonNullable<CMsg["policy"]> }) {
  const cfg = {
    passed: { color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", Icon: Check, label: "Passou" },
    failed: { color: "text-destructive bg-destructive/10 border-destructive/20", Icon: X, label: "Falhou" },
    requires_approval: {
      color: "text-amber-400 bg-amber-400/10 border-amber-400/20",
      Icon: AlertCircle,
      label: "Requer aprovação",
    },
  }[policy.result]

  const { Icon } = cfg

  return (
    <div className="flex justify-center py-1">
      <div className={cn("flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs", cfg.color)}>
        <Icon className="size-3.5 shrink-0" />
        <span>
          <strong>Política:</strong> {policy.name} — <strong>{cfg.label}</strong>
        </span>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   InlineArtifact
───────────────────────────────────────────────────────────────── */

function InlineArtifact({ artifact }: { artifact: NonNullable<CMsg["artifact"]> }) {
  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
        <Sparkles className="size-3.5 text-violet-400" />
        <span className="text-xs font-medium text-card-foreground">{artifact.title}</span>
        <span className="ml-auto rounded-sm bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-400">
          KPI
        </span>
      </div>
      <div className="grid grid-cols-2 gap-px bg-border">
        {artifact.items.map((item) => (
          <div key={item.label} className="bg-card px-3 py-2.5">
            <p className="text-[10px] text-muted-foreground">{item.label}</p>
            <p className="mt-0.5 text-base font-bold text-card-foreground">{item.value}</p>
            {item.sub && <p className="text-[10px] text-muted-foreground">{item.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ApprovalCard
───────────────────────────────────────────────────────────────── */

function ApprovalCard({
  approval,
  onApprove,
  onReject,
}: {
  approval: NonNullable<CMsg["approval"]>
  onApprove: () => void
  onReject: () => void
}) {
  return (
    <div
      className={cn(
        "mt-2 overflow-hidden rounded-lg border",
        approval.status === "pending" && "border-amber-400/30 bg-amber-400/5",
        approval.status === "approved" && "border-emerald-400/30 bg-emerald-400/5",
        approval.status === "rejected" && "border-destructive/30 bg-destructive/5",
      )}
    >
      <div className="flex items-center justify-between border-b border-border/50 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <AlertCircle
            className={cn(
              "size-3.5",
              approval.status === "pending" && "text-amber-400",
              approval.status === "approved" && "text-emerald-400",
              approval.status === "rejected" && "text-destructive",
            )}
          />
          <span className="text-xs font-semibold text-foreground">Aprovação necessária</span>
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
          <span className="text-muted-foreground">Ação</span>
          <span className="text-foreground">{approval.action}</span>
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
              className="flex-1 rounded-md bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 transition-colors"
            >
              Aprovar
            </button>
            <button
              onClick={onReject}
              className="flex-1 rounded-md bg-destructive/15 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/25 transition-colors"
            >
              Rejeitar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ChannelConversation
───────────────────────────────────────────────────────────────── */

function ChannelConversation({ channel }: { channel: Channel }) {
  const [input, setInput] = React.useState("")
  const [messages, setMessages] = React.useState<CMsg[]>(
    CHANNEL_MESSAGES[channel.id] ?? FALLBACK_MESSAGES,
  )
  const [isTyping, setIsTyping] = React.useState(false)
  const endRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    setMessages(CHANNEL_MESSAGES[channel.id] ?? FALLBACK_MESSAGES)
  }, [channel.id])

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  function handleApprove(id: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id && m.approval ? { ...m, approval: { ...m.approval, status: "approved" } } : m)),
    )
  }

  function handleReject(id: string) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id && m.approval ? { ...m, approval: { ...m.approval, status: "rejected" } } : m)),
    )
  }

  function handleSend() {
    if (!input.trim()) return
    const msg: CMsg = {
      id: String(Date.now()),
      role: "user",
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    }
    setMessages((p) => [...p, msg])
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
          agentRole: "CFO",
          content: "Entendido. Processando sua solicitação…",
          timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        },
      ])
    }, 2000)
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Channel header */}
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {channel.isAI ? (
            <Sparkles className="size-4 shrink-0 text-violet-400" />
          ) : (
            <Hash className="size-4 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate text-sm font-semibold text-foreground">{channel.name}</span>
          <span className={cn("shrink-0 rounded-sm px-1.5 py-0.5 text-[10px] font-medium", TYPE_COLORS[channel.type])}>
            {TYPE_LABELS[channel.type]}
          </span>
          {channel.value && (
            <span className="text-xs text-muted-foreground tabular-nums">{channel.value}</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="flex -space-x-1">
            {channel.participants.map((p, i) => (
              <span
                key={i}
                className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-foreground ring-1 ring-background"
              >
                {p}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="size-3.5" />
            {channel.participants.length}
          </div>
          <button className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <MoreHorizontal className="size-4" />
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 px-4 py-4">
        <div className="text-center">
          <span className="rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground">Hoje</span>
        </div>

        {messages.map((msg) => (
          <div key={msg.id}>
            {msg.role === "system" && msg.policy && <PolicyBadge policy={msg.policy} />}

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
                    {msg.agentRole && (
                      <span className="ml-1.5 rounded-sm bg-muted px-1 py-px text-[10px] font-normal text-muted-foreground">
                        {msg.agentRole}
                      </span>
                    )}
                    <span className="ml-2 font-normal">{msg.timestamp}</span>
                  </p>
                  {msg.content && (
                    <p className="text-sm leading-relaxed text-foreground">{msg.content}</p>
                  )}
                  {msg.artifact && <InlineArtifact artifact={msg.artifact} />}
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

        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-border p-3">
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSend()
            }}
            placeholder={`Mensagem em #${channel.name}…`}
            rows={2}
            className="w-full resize-none bg-transparent px-4 pt-3 pb-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            style={{ maxHeight: "120px" }}
          />
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            <div className="flex items-center gap-1">
              <button className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground">
                <Paperclip className="size-4" />
              </button>
              <button className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground">
                <Bot className="size-4" />
              </button>
            </div>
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
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Empty state
───────────────────────────────────────────────────────────────── */

function ChannelEmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-background text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Hash className="size-6 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">Selecione um canal</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Escolha um canal à esquerda para ver a conversa
        </p>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function ChannelsPage() {
  const searchParams = useSearchParams()
  const chParam = searchParams.get("ch")

  const initialId = chParam
    ? (CHANNELS.find((c) => c.name === chParam)?.id ?? "ch-001")
    : "ch-001"

  const [selectedId, setSelectedId] = React.useState<string | null>(initialId)

  // Sync when URL param changes (sidebar nav)
  React.useEffect(() => {
    if (chParam) {
      const found = CHANNELS.find((c) => c.name === chParam)
      if (found) setSelectedId(found.id)
    }
  }, [chParam])

  const selectedChannel = CHANNELS.find((c) => c.id === selectedId) ?? null

  return (
    <div className="flex h-full overflow-hidden">
      <ChannelListPanel
        channels={CHANNELS}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      {selectedChannel ? (
        <ChannelConversation key={selectedChannel.id} channel={selectedChannel} />
      ) : (
        <ChannelEmptyState />
      )}
    </div>
  )
}
