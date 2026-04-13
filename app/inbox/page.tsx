"use client"

import * as React from "react"
import {
  AlertCircle,
  Bell,
  Check,
  CheckCheck,
  ChevronRight,
  MessageSquare,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type ItemType = "approval" | "mention" | "update" | "system"
type ItemStatus = "unread" | "read" | "actioned"

interface InboxItem {
  id: string
  type: ItemType
  source: string
  summary: string
  detail?: string
  time: string
  status: ItemStatus
  agentName?: string
  actions?: Array<{ label: string; variant: "primary" | "ghost" | "destructive" }>
}

const ITEMS: InboxItem[] = [
  {
    id: "1",
    type: "approval",
    source: "Tarefa: Análise — Construtora Horizonte",
    agentName: "Jordan",
    summary: "Jordan solicita aprovação para operação de R$ 3,4M — score 724, risco baixo.",
    detail: "Aprovação requer autorização humana conforme Política: Operações acima de R$ 3M.",
    time: "há 2 min",
    status: "unread",
    actions: [
      { label: "Aprovar", variant: "primary" },
      { label: "Rejeitar", variant: "destructive" },
      { label: "Ver tarefa", variant: "ghost" },
    ],
  },
  {
    id: "2",
    type: "mention",
    source: "# operations",
    agentName: "Sam",
    summary: "@Pedro — Preciso de sua revisão no checklist de documentação da SPE Rio Claro antes de avançar.",
    time: "há 18 min",
    status: "unread",
    actions: [{ label: "Responder", variant: "ghost" }],
  },
  {
    id: "3",
    type: "approval",
    source: "Tarefa: LQ-4820 — Incorporadora Boa Vista",
    agentName: "Alex",
    summary: "Alex aguarda aprovação para contato com o comprador. Limiar de risco próximo.",
    time: "há 45 min",
    status: "unread",
    actions: [
      { label: "Aprovar", variant: "primary" },
      { label: "Rejeitar", variant: "destructive" },
    ],
  },
  {
    id: "4",
    type: "update",
    source: "# liquidez-001",
    agentName: "Sistema",
    summary: "Canal liquidez-001: novo evento de liquidez detectado. FII Patrimonial atingiu 95% do limiar.",
    time: "há 1h",
    status: "read",
    actions: [{ label: "Ver canal", variant: "ghost" }],
  },
  {
    id: "5",
    type: "system",
    source: "Rotina: Monitoramento diário",
    summary: "Rotina de monitoramento concluída. 4 operações verificadas, 1 alerta de SLA gerado.",
    time: "há 2h",
    status: "read",
  },
  {
    id: "6",
    type: "update",
    source: "Canal: general",
    agentName: "Maya",
    summary: "Maya concluiu a atualização do conector Serasa. Latência reduzida em 40%.",
    time: "Ontem às 16:42",
    status: "read",
  },
  {
    id: "7",
    type: "approval",
    source: "Tarefa: LQ-4815 — Grupo Terraço",
    agentName: "Jordan",
    summary: "Operação LQ-4815 aprovada por você em 11/04. Documentação arquivada.",
    time: "2 dias atrás",
    status: "actioned",
  },
]

const TYPE_CONFIG: Record<ItemType, { icon: React.ElementType; color: string; label: string }> = {
  approval: { icon: AlertCircle, color: "text-amber-400", label: "Aprovação" },
  mention: { icon: MessageSquare, color: "text-chart-1", label: "Menção" },
  update: { icon: Bell, color: "text-muted-foreground", label: "Atualização" },
  system: { icon: RefreshCw, color: "text-muted-foreground", label: "Sistema" },
}

type FilterTab = "all" | "approvals" | "mentions" | "updates" | "system"

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function InboxPage() {
  const [activeTab, setActiveTab] = React.useState<FilterTab>("all")
  const [items, setItems] = React.useState(ITEMS)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())

  const filtered = items.filter((item) => {
    if (activeTab === "all") return true
    if (activeTab === "approvals") return item.type === "approval"
    if (activeTab === "mentions") return item.type === "mention"
    if (activeTab === "updates") return item.type === "update"
    if (activeTab === "system") return item.type === "system"
    return true
  })

  const unreadCount = items.filter((i) => i.status === "unread").length

  function markRead(id: string) {
    setItems((p) => p.map((i) => (i.id === id ? { ...i, status: "read" } : i)))
  }

  function dismiss(id: string) {
    setItems((p) => p.filter((i) => i.id !== id))
  }

  function toggleSelect(id: string) {
    setSelected((p) => {
      const next = new Set(p)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "Todos" },
    { key: "approvals", label: "Aprovações" },
    { key: "mentions", label: "Menções" },
    { key: "updates", label: "Atualizações" },
    { key: "system", label: "Sistema" },
  ]

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <Bell className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Inbox</span>
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[10px] font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selected.size > 0 && (
            <>
              <button
                onClick={() => { selected.forEach(markRead); setSelected(new Set()) }}
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <CheckCheck className="size-3.5" />
                Marcar lidos
              </button>
              <button
                onClick={() => { selected.forEach(dismiss); setSelected(new Set()) }}
                className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <Trash2 className="size-3.5" />
                Dispensar
              </button>
            </>
          )}
        </div>
      </header>

      {/* Filter tabs */}
      <div className="flex shrink-0 gap-1 border-b border-border px-6">
        {tabs.map((t) => {
          const count = t.key === "all" ? unreadCount : items.filter((i) => i.status === "unread" && (t.key === "approvals" ? i.type === "approval" : t.key === "mentions" ? i.type === "mention" : t.key === "updates" ? i.type === "update" : i.type === "system")).length
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-xs font-medium transition-colors",
                activeTab === t.key
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {count > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-white leading-none">
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground">
            <Check className="size-8 opacity-40" />
            <p className="text-sm">Tudo em dia</p>
          </div>
        ) : (
          filtered.map((item) => {
            const cfg = TYPE_CONFIG[item.type]
            const Icon = cfg.icon
            const isUnread = item.status === "unread"
            const isSelected = selected.has(item.id)

            return (
              <div
                key={item.id}
                className={cn(
                  "group flex gap-4 border-b border-border px-6 py-4 transition-colors cursor-pointer",
                  isUnread ? "bg-muted/30" : "hover:bg-muted/20",
                  isSelected && "bg-primary/5",
                )}
                onClick={() => { markRead(item.id); toggleSelect(item.id) }}
              >
                {/* Select + unread dot */}
                <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5">
                  <div
                    className={cn(
                      "flex size-4 items-center justify-center rounded",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "border border-border hover:border-primary",
                    )}
                    onClick={(e) => { e.stopPropagation(); toggleSelect(item.id) }}
                  >
                    {isSelected && <Check className="size-2.5" />}
                  </div>
                  {isUnread && (
                    <span className="size-1.5 rounded-full bg-primary shrink-0" />
                  )}
                </div>

                {/* Icon */}
                <div className={cn("mt-0.5 shrink-0", cfg.color)}>
                  <Icon className="size-4" />
                </div>

                {/* Content */}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {item.agentName && item.agentName !== "Sistema" && (
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground">
                          {item.agentName[0]}
                        </span>
                      )}
                      {item.type === "system" && (
                        <Shield className="size-3.5 text-muted-foreground shrink-0" />
                      )}
                      <span className="truncate text-xs text-muted-foreground">{item.source}</span>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{item.time}</span>
                  </div>

                  <p className={cn("text-sm leading-snug", isUnread ? "font-medium text-foreground" : "text-muted-foreground")}>
                    {item.summary}
                  </p>

                  {item.detail && (
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  )}

                  {item.actions && item.status !== "actioned" && (
                    <div className="mt-1 flex flex-wrap gap-2">
                      {item.actions.map((action) => (
                        <button
                          key={action.label}
                          onClick={(e) => { e.stopPropagation(); markRead(item.id) }}
                          className={cn(
                            "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                            action.variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/80",
                            action.variant === "ghost" && "border border-border text-foreground hover:bg-muted",
                            action.variant === "destructive" && "bg-destructive/15 text-destructive hover:bg-destructive/25",
                          )}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {item.status === "actioned" && (
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Check className="size-3 text-emerald-400" />
                      Ação tomada
                    </div>
                  )}
                </div>

                {/* Dismiss */}
                <button
                  onClick={(e) => { e.stopPropagation(); dismiss(item.id) }}
                  className="mt-0.5 shrink-0 flex size-6 items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-muted hover:text-foreground transition-all"
                  aria-label="Dismiss"
                >
                  <X className="size-3.5" />
                </button>

                {item.type !== "system" && (
                  <ChevronRight className="mt-0.5 shrink-0 size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
