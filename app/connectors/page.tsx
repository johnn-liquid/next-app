"use client"

import * as React from "react"
import {
  AlertCircle,
  Check,
  Clock,
  Link as LinkIcon,
  Plug,
  Plus,
  RefreshCw,
  Settings,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type ConnectorStatus = "connected" | "error" | "disconnected" | "configuring"

interface Connector {
  id: string
  name: string
  description: string
  category: string
  status: ConnectorStatus
  lastSync: string
  callCount: number
  logoText: string
  logoColor: string
}

const CONNECTORS: Connector[] = [
  {
    id: "serasa",
    name: "Serasa Experian",
    description: "Bureau de crédito — score, débitos, protestos e histórico de pagamentos.",
    category: "Crédito",
    status: "connected",
    lastSync: "há 3 min",
    callCount: 1284,
    logoText: "SE",
    logoColor: "bg-blue-500",
  },
  {
    id: "spc",
    name: "SPC Brasil",
    description: "Consulta de inadimplência, cheques devolvidos e histórico de crédito.",
    category: "Crédito",
    status: "connected",
    lastSync: "há 15 min",
    callCount: 432,
    logoText: "SP",
    logoColor: "bg-red-500",
  },
  {
    id: "receita",
    name: "Receita Federal",
    description: "Validação de CNPJ e CPF, situação cadastral e vínculos societários.",
    category: "Conformidade",
    status: "connected",
    lastSync: "há 1h",
    callCount: 890,
    logoText: "RF",
    logoColor: "bg-emerald-600",
  },
  {
    id: "bacen",
    name: "Banco Central (SCR)",
    description: "Sistema de Crédito do Banco Central — exposição total de crédito no sistema financeiro.",
    category: "Regulatório",
    status: "error",
    lastSync: "há 2h — erro",
    callCount: 124,
    logoText: "BC",
    logoColor: "bg-amber-500",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Notificações e alertas de operações enviados para canais do Slack.",
    category: "Comunicação",
    status: "connected",
    lastSync: "há 2 min",
    callCount: 342,
    logoText: "SL",
    logoColor: "bg-violet-500",
  },
  {
    id: "sheets",
    name: "Google Sheets",
    description: "Exportação de dados de portfólio e relatórios para planilhas Google.",
    category: "Produtividade",
    status: "disconnected",
    lastSync: "Nunca",
    callCount: 0,
    logoText: "GS",
    logoColor: "bg-chart-2",
  },
  {
    id: "hubspot",
    name: "HubSpot CRM",
    description: "Sincronização de clientes, oportunidades e status de operações.",
    category: "CRM",
    status: "disconnected",
    lastSync: "Nunca",
    callCount: 0,
    logoText: "HB",
    logoColor: "bg-orange-500",
  },
  {
    id: "docusign",
    name: "DocuSign",
    description: "Assinatura digital de contratos e documentos de operações de crédito.",
    category: "Documentos",
    status: "configuring",
    lastSync: "Em configuração",
    callCount: 0,
    logoText: "DS",
    logoColor: "bg-chart-3",
  },
]

const STATUS_CONFIG: Record<ConnectorStatus, { label: string; icon: React.ElementType; color: string; dot: string }> = {
  connected: { label: "Conectado", icon: Check, color: "text-emerald-400", dot: "bg-emerald-400" },
  error: { label: "Erro", icon: AlertCircle, color: "text-destructive", dot: "bg-destructive" },
  disconnected: { label: "Desconectado", icon: X, color: "text-muted-foreground", dot: "bg-muted-foreground" },
  configuring: { label: "Configurando", icon: RefreshCw, color: "text-amber-400", dot: "bg-amber-400" },
}

const CATEGORIES = ["Todos", ...Array.from(new Set(CONNECTORS.map((c) => c.category)))]

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function ConnectorsPage() {
  const [filter, setFilter] = React.useState("Todos")

  const filtered = CONNECTORS.filter((c) => filter === "Todos" || c.category === filter)

  const connectedCount = CONNECTORS.filter((c) => c.status === "connected").length
  const errorCount = CONNECTORS.filter((c) => c.status === "error").length

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <Plug className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Connectors</span>
          <span className="text-xs text-muted-foreground">
            {connectedCount} conectado{connectedCount !== 1 ? "s" : ""}
            {errorCount > 0 && (
              <span className="ml-1 text-destructive">· {errorCount} com erro</span>
            )}
          </span>
        </div>
        <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
          <Plus className="size-3.5" />
          Adicionar conector
        </button>
      </header>

      {/* Category filter */}
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-border px-6 py-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={cn(
              "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              filter === cat
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((connector) => {
            const cfg = STATUS_CONFIG[connector.status]
            const StatusIcon = cfg.icon

            return (
              <div
                key={connector.id}
                className={cn(
                  "flex flex-col gap-4 rounded-xl border bg-card p-5 transition-colors",
                  connector.status === "error"
                    ? "border-destructive/30"
                    : connector.status === "connected"
                    ? "border-border hover:border-border/80"
                    : "border-border/50 opacity-70",
                )}
              >
                {/* Logo + name + status */}
                <div className="flex items-center gap-3">
                  <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white", connector.logoColor)}>
                    {connector.logoText}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-card-foreground">{connector.name}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className={cn("size-1.5 rounded-full shrink-0", cfg.dot)} />
                      <span className={cn("text-[11px]", cfg.color)}>{cfg.label}</span>
                    </div>
                  </div>
                  <button className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                    <Settings className="size-3.5" />
                  </button>
                </div>

                {/* Description */}
                <p className="text-xs text-muted-foreground leading-relaxed flex-1">{connector.description}</p>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {connector.lastSync}
                    </div>
                    {connector.callCount > 0 && (
                      <div className="flex items-center gap-1">
                        <LinkIcon className="size-3" />
                        {connector.callCount.toLocaleString("pt-BR")}
                      </div>
                    )}
                  </div>

                  <button
                    className={cn(
                      "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                      connector.status === "connected"
                        ? "border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                        : connector.status === "error"
                        ? "bg-destructive/15 text-destructive hover:bg-destructive/25"
                        : "bg-primary/15 text-primary hover:bg-primary/25",
                    )}
                  >
                    {connector.status === "connected"
                      ? "Configurar"
                      : connector.status === "error"
                      ? "Ver erro"
                      : connector.status === "configuring"
                      ? "Continuar"
                      : "Conectar"}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
