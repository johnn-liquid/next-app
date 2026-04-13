"use client"

import * as React from "react"
import {
  AlertCircle,
  Archive,
  Check,
  Clock,
  Edit2,
  FileText,
  Plus,
  Shield,
  ToggleLeft,
  ToggleRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type PolicyStatus = "active" | "draft" | "archived"
type PolicyDomain = "credit" | "repasse" | "liquidity" | "system"

interface Policy {
  id: string
  name: string
  description: string
  domain: PolicyDomain
  status: PolicyStatus
  trigger: string
  action: string
  approvalRequired: boolean
  approver: string
  lastModified: string
  fireCount: number
  affectedAgents: string[]
}

const POLICIES: Policy[] = [
  {
    id: "p1",
    name: "Aprovação humana — Operações acima de R$ 3M",
    description: "Toda operação de crédito com valor acima de R$ 3 milhões requer aprovação explícita de um usuário humano antes de prosseguir.",
    domain: "credit",
    status: "active",
    trigger: "Valor da operação > R$ 3.000.000",
    action: "Pausar agente · Enviar para aprovação · Notificar Inbox",
    approvalRequired: true,
    approver: "Admin ou Analyst",
    lastModified: "há 5 dias",
    fireCount: 3,
    affectedAgents: ["Jordan"],
  },
  {
    id: "p2",
    name: "Score mínimo de aprovação automática",
    description: "Operações com score de bureau acima de 680 e risco classificado como Baixo podem ser aprovadas automaticamente pelo agente.",
    domain: "credit",
    status: "active",
    trigger: "Score Serasa ≥ 680 E Risco = Baixo",
    action: "Aprovar automaticamente · Registrar decisão com proveniência",
    approvalRequired: false,
    approver: "Automático",
    lastModified: "há 12 dias",
    fireCount: 28,
    affectedAgents: ["Jordan"],
  },
  {
    id: "p3",
    name: "Bloqueio em inadimplência ativa",
    description: "Impede a aprovação de qualquer operação para CPF ou CNPJ com registro de inadimplência ativa nos últimos 24 meses.",
    domain: "credit",
    status: "active",
    trigger: "Inadimplência ativa nos últimos 24 meses = Sim",
    action: "Bloquear operação · Notificar motivo ao operador · Inbox P0",
    approvalRequired: false,
    approver: "Não aplicável",
    lastModified: "há 3 dias",
    fireCount: 7,
    affectedAgents: ["Jordan", "Alex"],
  },
  {
    id: "p4",
    name: "Alerta de limiar de liquidez",
    description: "Dispara notificação quando um ativo monitorado atingir 90% do limiar de liquidez configurado no portfólio.",
    domain: "liquidity",
    status: "active",
    trigger: "Percentual de liquidez ≥ 90%",
    action: "Criar canal de liquidez · Notificar Alex · Inbox P1",
    approvalRequired: false,
    approver: "Automático",
    lastModified: "há 20 dias",
    fireCount: 2,
    affectedAgents: ["Alex", "Sam"],
  },
  {
    id: "p5",
    name: "Exposição máxima por mutuário",
    description: "Limite de exposição total por CNPJ de R$ 20M. Operações que ultrapassem esse limite requerem aprovação de nível Admin.",
    domain: "credit",
    status: "draft",
    trigger: "Exposição total do mutuário > R$ 20.000.000",
    action: "Escalar para Admin · Bloquear aprovação automática",
    approvalRequired: true,
    approver: "Admin",
    lastModified: "há 2 dias",
    fireCount: 0,
    affectedAgents: ["Jordan"],
  },
  {
    id: "p6",
    name: "SLA de repasse — 48h",
    description: "Qualquer operação de repasse que ultrapasse 48h sem atualização deve gerar alerta automático de SLA.",
    domain: "repasse",
    status: "archived",
    trigger: "Operação de repasse sem atualização > 48h",
    action: "Alerta de SLA · Notificar Sam · Registro em Inbox P1",
    approvalRequired: false,
    approver: "Automático",
    lastModified: "há 30 dias",
    fireCount: 15,
    affectedAgents: ["Sam"],
  },
]

const STATUS_CONFIG: Record<PolicyStatus, { label: string; color: string }> = {
  active: { label: "Ativa", color: "bg-emerald-400/15 text-emerald-400" },
  draft: { label: "Rascunho", color: "bg-muted text-muted-foreground" },
  archived: { label: "Arquivada", color: "bg-muted text-muted-foreground" },
}

const DOMAIN_CONFIG: Record<PolicyDomain, { label: string; color: string }> = {
  credit: { label: "Crédito", color: "bg-chart-2/15 text-chart-2" },
  repasse: { label: "Repasse", color: "bg-chart-1/15 text-chart-1" },
  liquidity: { label: "Liquidez", color: "bg-emerald-400/15 text-emerald-400" },
  system: { label: "Sistema", color: "bg-muted text-muted-foreground" },
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function PoliciesPage() {
  const [selected, setSelected] = React.useState<Policy | null>(POLICIES[0])
  const [filter, setFilter] = React.useState<PolicyStatus | "all">("all")

  const filtered = POLICIES.filter((p) => filter === "all" || p.status === filter)

  return (
    <div className="flex h-full overflow-hidden bg-background">
      {/* ── Policy list ─────────────────────────── */}
      <div className="flex w-72 shrink-0 flex-col border-r border-border">
        {/* Header */}
        <div className="flex h-12 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2">
            <Shield className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">Policies</span>
          </div>
          <button className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/80 transition-colors">
            <Plus className="size-3.5" />
          </button>
        </div>

        {/* Status filter */}
        <div className="flex gap-1 border-b border-border px-3 py-2">
          {(["all", "active", "draft", "archived"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                "rounded-md px-2 py-1 text-[11px] font-medium transition-colors capitalize",
                filter === s
                  ? "bg-primary/15 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {s === "all" ? "Todas" : s === "active" ? "Ativas" : s === "draft" ? "Rascunho" : "Arquivadas"}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.map((policy) => {
            const status = STATUS_CONFIG[policy.status]
            const domain = DOMAIN_CONFIG[policy.domain]
            const isSelected = selected?.id === policy.id

            return (
              <button
                key={policy.id}
                onClick={() => setSelected(policy)}
                className={cn(
                  "flex w-full flex-col gap-1.5 border-b border-border px-4 py-3 text-left transition-colors",
                  isSelected ? "bg-muted" : "hover:bg-muted/50",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] font-medium text-foreground leading-snug line-clamp-2">
                    {policy.name}
                  </span>
                  {policy.status === "active" && (
                    <span className="mt-0.5 shrink-0 size-1.5 rounded-full bg-emerald-400" />
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium", domain.color)}>
                    {domain.label}
                  </span>
                  <span className={cn("rounded-sm px-1.5 py-0.5 text-[10px] font-medium", status.color)}>
                    {status.label}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {policy.fireCount} execuções · {policy.lastModified}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Policy detail ────────────────────────── */}
      {selected ? (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Detail header */}
          <div className="flex h-12 items-center justify-between border-b border-border px-6">
            <div className="flex items-center gap-2">
              <span className={cn("flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-medium", STATUS_CONFIG[selected.status].color)}>
                {selected.status === "active" ? <ToggleRight className="size-3" /> : <ToggleLeft className="size-3" />}
                {STATUS_CONFIG[selected.status].label}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                <Archive className="size-3.5" />
                Arquivar
              </button>
              <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
                <Edit2 className="size-3.5" />
                Editar
              </button>
            </div>
          </div>

          {/* Detail content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Name + description */}
            <div>
              <h1 className="text-xl font-bold text-foreground leading-tight">{selected.name}</h1>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{selected.description}</p>
            </div>

            {/* Rule cards */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {[
                { label: "Condição de disparo", value: selected.trigger, icon: AlertCircle, accent: "text-amber-400" },
                { label: "Ação executada", value: selected.action, icon: Zap, accent: "text-chart-1" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border bg-card p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <item.icon className={cn("size-4", item.accent)} />
                    <p className="text-xs font-semibold text-card-foreground">{item.label}</p>
                  </div>
                  <p className="text-sm text-muted-foreground font-mono leading-relaxed">{item.value}</p>
                </div>
              ))}
            </div>

            {/* Meta */}
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-semibold text-card-foreground mb-3">Metadados</p>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  ["Aprovação necessária", selected.approvalRequired ? "Sim" : "Não"],
                  ["Aprovador", selected.approver],
                  ["Domínio", DOMAIN_CONFIG[selected.domain].label],
                  ["Execuções", String(selected.fireCount)],
                  ["Última modificação", selected.lastModified],
                  ["Agentes afetados", selected.affectedAgents.join(", ")],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-0.5">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-medium text-card-foreground">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit log stub */}
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-card-foreground flex items-center gap-1.5">
                  <FileText className="size-3.5 text-muted-foreground" />
                  Log de auditoria
                </p>
                <button className="text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                  Exportar PDF
                </button>
              </div>
              {selected.fireCount > 0 ? (
                <div className="space-y-2">
                  {Array.from({ length: Math.min(selected.fireCount, 3) }, (_, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs">
                      <Check className="size-3.5 shrink-0 text-emerald-400" />
                      <span className="text-muted-foreground flex-1">
                        Política executada — resultado: {selected.approvalRequired ? "Aguardando aprovação" : "Aprovado automaticamente"}
                      </span>
                      <Clock className="size-3 shrink-0 text-muted-foreground" />
                      <span className="text-muted-foreground shrink-0">
                        {i === 0 ? "hoje" : i === 1 ? "ontem" : "há 3 dias"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Nenhuma execução registrada.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          <p className="text-sm">Selecione uma política</p>
        </div>
      )}
    </div>
  )
}

function Zap(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  )
}
