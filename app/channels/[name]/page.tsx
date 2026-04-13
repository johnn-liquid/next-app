"use client"

import * as React from "react"
import { useParams } from "next/navigation"
import {
  AlertCircle,
  Bot,
  Check,
  Clock,
  Hash,
  Loader2,
  MoreHorizontal,
  Paperclip,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Types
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

/* ─────────────────────────────────────────────────────────────────
   Channel metadata
───────────────────────────────────────────────────────────────── */

interface ChannelMeta {
  label: string
  type: string
  value?: string
  participants: string[]
  isAI?: boolean
}

const CHANNEL_META: Record<string, ChannelMeta> = {
  "construtora-horizonte": {
    label: "construtora-horizonte",
    type: "Crédito",
    value: "R$ 3,4M",
    participants: ["P", "J"],
  },
  "incorporadora-boa-vista": {
    label: "incorporadora-boa-vista",
    type: "Repasse",
    value: "R$ 7,1M",
    participants: ["P", "A", "J"],
  },
  "spe-rio-claro": {
    label: "spe-rio-claro",
    type: "Crédito",
    value: "R$ 1,9M",
    participants: ["M"],
  },
  "fii-patrimonial": {
    label: "fii-patrimonial",
    type: "Liquidez",
    value: "R$ 5,5M",
    participants: ["S"],
  },
  general: { label: "general", type: "Interno", participants: ["P", "A", "M", "J", "S"] },
  operations: { label: "operations", type: "Interno", participants: ["P", "J", "M"] },
  "liquidez-001": { label: "liquidez-001", type: "IA", participants: ["P"], isAI: true },
}

/* ─────────────────────────────────────────────────────────────────
   Message data per channel
───────────────────────────────────────────────────────────────── */

const CHANNEL_MESSAGES: Record<string, CMsg[]> = {
  "construtora-horizonte": [
    {
      id: "1",
      role: "user",
      content: "Jordan, análise completa para a Construtora Horizonte. CNPJ 12.345.678/0001-90, solicitam R$ 3,4M para empreendimento residencial em SP.",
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
      content: "Bureaus consultados. Score acima do limiar mínimo, risco classificado como baixo.",
      timestamp: "10:44",
      artifact: {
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
  "incorporadora-boa-vista": [
    {
      id: "1",
      role: "user",
      content: "Alex, relatório de repasse da Incorporadora Boa Vista para o fechamento do trimestre.",
      timestamp: "09:15",
    },
    {
      id: "2",
      role: "agent",
      agent: "Alex",
      agentRole: "CEO",
      content: "Consolidando dados do repasse Boa Vista. 7 tarefas concluídas, R$ 7,1M em operações.",
      timestamp: "09:16",
    },
    {
      id: "3",
      role: "agent",
      agent: "Alex",
      agentRole: "CEO",
      content: "Relatório gerado. Todas as métricas dentro dos parâmetros. LTV médio de 62%, inadimplência zero.",
      timestamp: "09:18",
      artifact: {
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
  operations: [
    {
      id: "1",
      role: "agent",
      agent: "Sam",
      agentRole: "Ops",
      content: "Rotina matinal concluída. Portfólio estável, nenhum alerta crítico.",
      timestamp: "08:01",
    },
    {
      id: "2",
      role: "system",
      policy: { name: "Verificação diária de portfólio", result: "passed" },
      timestamp: "08:01",
    },
    {
      id: "3",
      role: "user",
      content: "Alguma operação requer atenção hoje?",
      timestamp: "08:30",
    },
    {
      id: "4",
      role: "agent",
      agent: "Jordan",
      agentRole: "CFO",
      content: "Sim — Construtora Horizonte aguarda aprovação humana (R$ 3,4M). Prazo até 18h. Demais operações seguem normais.",
      timestamp: "08:31",
    },
  ],
  general: [
    {
      id: "1",
      role: "agent",
      agent: "Alex",
      agentRole: "CEO",
      content: "Bom dia. Portfólio ativo em R$ 142,8M (+4,2% vs. mês anterior). 38 operações em análise.",
      timestamp: "08:00",
    },
    {
      id: "2",
      role: "user",
      content: "Ótimo. Algum destaque para hoje?",
      timestamp: "08:05",
    },
    {
      id: "3",
      role: "agent",
      agent: "Alex",
      agentRole: "CEO",
      content: "Construtora Horizonte aguarda aprovação (R$ 3,4M). Incorporadora Boa Vista — relatório Q1 pronto para revisão.",
      timestamp: "08:06",
    },
  ],
  "liquidez-001": [
    {
      id: "1",
      role: "agent",
      agent: "Sam",
      agentRole: "Ops",
      content: "Canal de liquidez ativo. Monitorando índices em tempo real.",
      timestamp: "08:00",
    },
    {
      id: "2",
      role: "user",
      content: "Sam, configure um alerta se o índice de cobertura cair abaixo de 1,2.",
      timestamp: "08:10",
    },
    {
      id: "3",
      role: "agent",
      agent: "Sam",
      agentRole: "Ops",
      content: "Alerta configurado. Limiar: 1,2. Monitoramento contínuo — próxima verificação em 15 min.",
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
   Sub-components
───────────────────────────────────────────────────────────────── */

function PolicyBadge({ policy }: { policy: NonNullable<CMsg["policy"]> }) {
  const cfg = {
    passed: { color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20", Icon: Check, label: "Passou" },
    failed: { color: "text-destructive bg-destructive/10 border-destructive/20", Icon: X, label: "Falhou" },
    requires_approval: { color: "text-amber-400 bg-amber-400/10 border-amber-400/20", Icon: AlertCircle, label: "Requer aprovação" },
  }[policy.result]
  const { Icon } = cfg
  return (
    <div className="flex justify-center py-1">
      <div className={cn("flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs", cfg.color)}>
        <Icon className="size-3.5 shrink-0" />
        <span><strong>Política:</strong> {policy.name} — <strong>{cfg.label}</strong></span>
      </div>
    </div>
  )
}

function InlineArtifact({ artifact }: { artifact: NonNullable<CMsg["artifact"]> }) {
  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
        <Sparkles className="size-3.5 text-violet-400" />
        <span className="text-xs font-medium text-card-foreground">{artifact.title}</span>
        <span className="ml-auto rounded-sm bg-violet-400/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-400">KPI</span>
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
    <div className={cn(
      "mt-2 overflow-hidden rounded-lg border",
      approval.status === "pending" && "border-amber-400/30 bg-amber-400/5",
      approval.status === "approved" && "border-emerald-400/30 bg-emerald-400/5",
      approval.status === "rejected" && "border-destructive/30 bg-destructive/5",
    )}>
      <div className="flex items-center justify-between border-b border-border/50 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <AlertCircle className={cn("size-3.5",
            approval.status === "pending" && "text-amber-400",
            approval.status === "approved" && "text-emerald-400",
            approval.status === "rejected" && "text-destructive",
          )} />
          <span className="text-xs font-semibold text-foreground">Aprovação necessária</span>
        </div>
        <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium",
          approval.status === "pending" && "bg-amber-400/15 text-amber-400",
          approval.status === "approved" && "bg-emerald-400/15 text-emerald-400",
          approval.status === "rejected" && "bg-destructive/15 text-destructive",
        )}>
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
            <button onClick={onApprove} className="flex-1 rounded-md bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/30 transition-colors">
              Aprovar
            </button>
            <button onClick={onReject} className="flex-1 rounded-md bg-destructive/15 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/25 transition-colors">
              Rejeitar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function ChannelPage() {
  const params = useParams()
  const name = typeof params.name === "string" ? params.name : ""

  const meta = CHANNEL_META[name] ?? {
    label: name,
    type: "Canal",
    participants: [],
  }

  const [input, setInput] = React.useState("")
  const [messages, setMessages] = React.useState<CMsg[]>(
    CHANNEL_MESSAGES[name] ?? FALLBACK_MESSAGES,
  )
  const [isTyping, setIsTyping] = React.useState(false)
  const endRef = React.useRef<HTMLDivElement>(null)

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
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {meta.isAI ? (
            <Sparkles className="size-4 shrink-0 text-violet-400" />
          ) : (
            <Hash className="size-4 shrink-0 text-muted-foreground" />
          )}
          <span className="truncate text-sm font-semibold text-foreground">{meta.label}</span>
          <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {meta.type}
          </span>
          {meta.value && (
            <span className="text-xs text-muted-foreground tabular-nums">{meta.value}</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {meta.participants.length > 0 && (
            <>
              <div className="flex -space-x-1">
                {meta.participants.map((p, i) => (
                  <span key={i} className="flex size-6 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-foreground ring-1 ring-background">
                    {p}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3.5" />
                {meta.participants.length}
              </div>
            </>
          )}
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
                  {msg.content && <p className="text-sm leading-relaxed text-foreground">{msg.content}</p>}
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
            placeholder={`Mensagem em #${meta.label}…`}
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
