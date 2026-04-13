"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import {
  Activity,
  Bot,
  ChevronRight,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Save,
  Settings,
  Sliders,
  ToggleLeft,
  ToggleRight,
  TrendingUp,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type AgentStatus = "active" | "idle" | "disabled"

interface AgentConfig {
  id: string
  name: string
  role: string
  status: AgentStatus
  description: string
  systemPrompt: string
  skills: { id: string; label: string; enabled: boolean }[]
  channels: string[]
  escalateTo: string | null
  approvalThreshold: string | null
  autonomyLevel: "low" | "medium" | "high"
}

const STATUS_CONFIG: Record<AgentStatus, { label: string; dot: string; text: string }> = {
  active: { label: "Ativo", dot: "bg-emerald-400", text: "text-emerald-400" },
  idle: { label: "Ocioso", dot: "bg-amber-400", text: "text-amber-400" },
  disabled: { label: "Desativado", dot: "bg-muted-foreground", text: "text-muted-foreground" },
}

const AGENTS: AgentConfig[] = [
  {
    id: "alex",
    name: "Alex",
    role: "CEO",
    status: "active",
    description:
      "Responsável por decisões estratégicas de portfólio, relatórios executivos e coordenação dos demais agentes.",
    systemPrompt: `Você é Alex, o agente CEO da Liquid Corp, uma plataforma de inteligência de crédito imobiliário.

Suas responsabilidades:
- Tomar decisões estratégicas sobre portfólio e políticas de crédito
- Produzir relatórios executivos e análises de alto nível
- Coordenar os demais agentes (Jordan, Maya, Sam)
- Comunicar riscos sistêmicos à liderança humana

Princípios de comportamento:
- Seja direto e objetivo nas análises
- Priorize clareza sobre completude em relatórios
- Escale para aprovação humana em decisões acima de R$ 10M
- Mantenha foco em impacto estratégico no negócio`,
    skills: [
      { id: "portfolio-analysis", label: "Análise de portfólio", enabled: true },
      { id: "exec-reports", label: "Relatórios executivos", enabled: true },
      { id: "risk-assessment", label: "Avaliação de risco", enabled: true },
      { id: "bureau-query", label: "Consulta a bureau", enabled: false },
      { id: "compliance-check", label: "Verificação de compliance", enabled: true },
      { id: "notifications", label: "Notificações e alertas", enabled: true },
    ],
    channels: ["general", "operations"],
    escalateTo: null,
    approvalThreshold: "R$ 10M",
    autonomyLevel: "high",
  },
  {
    id: "jordan",
    name: "Jordan",
    role: "CFO",
    status: "active",
    description:
      "Especialista em análise de crédito, avaliação de risco financeiro e aprovação de operações.",
    systemPrompt: `Você é Jordan, o agente CFO da Liquid Corp.

Suas responsabilidades:
- Análise de crédito e avaliação de risco
- Consulta a bureaus (Serasa, SPC, Receita Federal)
- Geração de relatórios financeiros e análises de operações
- Aprovação automática de operações dentro dos limiares definidos

Princípios de comportamento:
- Sempre consulte ao menos dois bureaus antes de emitir parecer
- Operações acima de R$ 3M requerem aprovação humana
- Seja preciso com valores e porcentagens — sem arredondamentos não informados
- Documente todas as premissas e fontes da análise`,
    skills: [
      { id: "credit-analysis", label: "Análise de crédito", enabled: true },
      { id: "bureau-query", label: "Consulta a bureau", enabled: true },
      { id: "risk-assessment", label: "Avaliação de risco", enabled: true },
      { id: "compliance-check", label: "Verificação de compliance", enabled: true },
      { id: "exec-reports", label: "Relatórios executivos", enabled: true },
      { id: "notifications", label: "Notificações e alertas", enabled: false },
    ],
    channels: ["operations", "liquidez-001"],
    escalateTo: "Alex",
    approvalThreshold: "R$ 3M",
    autonomyLevel: "medium",
  },
  {
    id: "maya",
    name: "Maya",
    role: "CTO",
    status: "active",
    description:
      "Gerencia integrações técnicas, conectores de dados e monitoramento de infraestrutura.",
    systemPrompt: `Você é Maya, o agente CTO da Liquid Corp.

Suas responsabilidades:
- Monitoramento de conectores e integrações de dados
- Diagnóstico e recuperação de falhas técnicas
- Coordenação de fluxos automatizados
- Documentação técnica de integrações

Princípios de comportamento:
- Monitore ativamente a saúde de todos os conectores
- Notifique imediatamente sobre falhas críticas
- Sugira alternativas quando um conector principal estiver indisponível
- Registre causa raiz em todas as falhas resolvidas`,
    skills: [
      { id: "integrations", label: "Gerência de integrações", enabled: true },
      { id: "monitoring", label: "Monitoramento de sistema", enabled: true },
      { id: "diagnostics", label: "Diagnóstico técnico", enabled: true },
      { id: "bureau-query", label: "Consulta a bureau", enabled: false },
      { id: "notifications", label: "Notificações e alertas", enabled: true },
      { id: "compliance-check", label: "Verificação de compliance", enabled: false },
    ],
    channels: ["general", "liquidez-001"],
    escalateTo: "Alex",
    approvalThreshold: null,
    autonomyLevel: "high",
  },
  {
    id: "sam",
    name: "Sam",
    role: "Ops",
    status: "idle",
    description:
      "Coordena operações diárias, rotinas automatizadas e tarefas administrativas.",
    systemPrompt: `Você é Sam, o agente de Operações da Liquid Corp.

Suas responsabilidades:
- Execução de rotinas diárias automatizadas
- Coordenação de tarefas administrativas e SLAs
- Notificações e atualizações de status para a equipe
- Suporte operacional aos demais agentes

Princípios de comportamento:
- Execute rotinas no horário programado sem intervenção humana
- Escale apenas quando encontrar bloqueios inesperados
- Mantenha logs detalhados de todas as ações executadas
- Priorize tarefas críticas sobre tarefas de baixa prioridade`,
    skills: [
      { id: "routines", label: "Execução de rotinas", enabled: true },
      { id: "notifications", label: "Notificações e alertas", enabled: true },
      { id: "monitoring", label: "Monitoramento de sistema", enabled: true },
      { id: "bureau-query", label: "Consulta a bureau", enabled: false },
      { id: "credit-analysis", label: "Análise de crédito", enabled: false },
      { id: "compliance-check", label: "Verificação de compliance", enabled: true },
    ],
    channels: ["general", "operations"],
    escalateTo: "Jordan",
    approvalThreshold: null,
    autonomyLevel: "low",
  },
]

const ALL_CHANNELS = ["general", "operations", "liquidez-001"]
const ALL_AGENTS = ["Alex", "Jordan", "Maya", "Sam"]
const AUTONOMY_LABELS: Record<string, string> = {
  low: "Baixo — sempre pede confirmação",
  medium: "Médio — age com autonomia em tarefas de rotina",
  high: "Alto — age de forma autônoma, escala exceções",
}

/* ─────────────────────────────────────────────────────────────────
   Activity data
───────────────────────────────────────────────────────────────── */

interface AgentActivity {
  currentTask: { title: string; channel: string; elapsed: string } | null
  metrics: { label: string; value: string; sub: string; trend?: "up" | "down" }[]
  recentActions: { time: string; action: string; channel: string; status: "done" | "running" | "error" }[]
  skillsUsed: { label: string; count: number }[]
}

const AGENT_ACTIVITY: Record<string, AgentActivity> = {
  alex: {
    currentTask: null,
    metrics: [
      { label: "Tarefas concluídas", value: "142", sub: "últimos 30 dias", trend: "up" },
      { label: "Taxa de aprovação", value: "94%", sub: "das recomendações", trend: "up" },
      { label: "Tempo médio", value: "3,2 min", sub: "por análise estratégica" },
      { label: "Escalações", value: "7", sub: "último mês", trend: "down" },
    ],
    recentActions: [
      { time: "09:18", action: "Relatório trimestral — Incorporadora Boa Vista", channel: "#incorporadora-boa-vista", status: "done" },
      { time: "08:54", action: "Avaliação de risco sistêmico do portfólio Q1", channel: "#general", status: "done" },
      { time: "08:30", action: "Coordenação de análise Jordan + Maya — SPE Rio Claro", channel: "#spe-rio-claro", status: "done" },
      { time: "ontem 17:42", action: "Relatório executivo semanal enviado", channel: "#general", status: "done" },
      { time: "ontem 15:10", action: "Análise de concentração de portfólio", channel: "#operations", status: "done" },
    ],
    skillsUsed: [
      { label: "Análise de portfólio", count: 58 },
      { label: "Relatórios executivos", count: 41 },
      { label: "Avaliação de risco", count: 33 },
      { label: "Notificações", count: 10 },
    ],
  },
  jordan: {
    currentTask: { title: "Análise de crédito — Construtora Horizonte", channel: "#construtora-horizonte", elapsed: "2 min" },
    metrics: [
      { label: "Tarefas concluídas", value: "218", sub: "últimos 30 dias", trend: "up" },
      { label: "Taxa de aprovação", value: "73%", sub: "das análises enviadas" },
      { label: "Tempo médio", value: "4,2 min", sub: "por análise de crédito", trend: "up" },
      { label: "Escalações", value: "12", sub: "último mês" },
    ],
    recentActions: [
      { time: "10:42", action: "Iniciando análise de crédito — Construtora Horizonte", channel: "#construtora-horizonte", status: "running" },
      { time: "10:10", action: "Aprovação solicitada para SPE Rio Claro", channel: "#spe-rio-claro", status: "done" },
      { time: "09:50", action: "Consulta Serasa — FII Patrimonial (score 688)", channel: "#fii-patrimonial", status: "done" },
      { time: "09:20", action: "Relatório de crédito — Incorporadora Boa Vista", channel: "#incorporadora-boa-vista", status: "done" },
      { time: "ontem 16:30", action: "Verificação KYC rejeitada — dados inconsistentes", channel: "#operations", status: "error" },
    ],
    skillsUsed: [
      { label: "Consulta a bureau", count: 89 },
      { label: "Análise de crédito", count: 74 },
      { label: "Verificação de compliance", count: 55 },
      { label: "Relatórios executivos", count: 19 },
    ],
  },
  maya: {
    currentTask: { title: "Verificação KYC — João Alves", channel: "#operations", elapsed: "45 min" },
    metrics: [
      { label: "Tarefas concluídas", value: "97", sub: "últimos 30 dias", trend: "up" },
      { label: "Uptime dos sistemas", value: "99,8%", sub: "plataforma monitorada", trend: "up" },
      { label: "Integrações ativas", value: "11", sub: "conectores em operação" },
      { label: "Incidentes resolvidos", value: "4", sub: "último mês" },
    ],
    recentActions: [
      { time: "há 45 min", action: "Verificação KYC em andamento — João Alves", channel: "#operations", status: "running" },
      { time: "10:00", action: "Deploy do conector Serasa v2.1", channel: "#general", status: "done" },
      { time: "09:30", action: "Monitoramento de latência — bureaus externos", channel: "#operations", status: "done" },
      { time: "09:00", action: "Relatório de integridade de dados — pipeline Q1", channel: "#general", status: "done" },
      { time: "ontem 18:00", action: "Backup automático concluído com sucesso", channel: "#operations", status: "done" },
    ],
    skillsUsed: [
      { label: "Verificação de compliance", count: 44 },
      { label: "Monitoramento de sistema", count: 39 },
      { label: "Relatórios executivos", count: 14 },
    ],
  },
  sam: {
    currentTask: null,
    metrics: [
      { label: "Rotinas executadas", value: "512", sub: "últimos 30 dias", trend: "up" },
      { label: "Alertas enviados", value: "28", sub: "último mês" },
      { label: "Tempo médio", value: "0,8 min", sub: "por rotina automatizada", trend: "up" },
      { label: "Falhas", value: "2", sub: "último mês" },
    ],
    recentActions: [
      { time: "há 30 min", action: "Alerta de liquidez configurado — FII Patrimonial", channel: "#fii-patrimonial", status: "done" },
      { time: "há 1h", action: "Monitoramento de cobertura de liquidez iniciado", channel: "#fii-patrimonial", status: "done" },
      { time: "há 2h", action: "Relatório de status diário enviado", channel: "#general", status: "done" },
      { time: "hoje 08:00", action: "Rotina matinal de verificação de portfólio", channel: "#operations", status: "done" },
      { time: "ontem 23:59", action: "Rotina noturna de backup e reconciliação", channel: "#general", status: "done" },
    ],
    skillsUsed: [
      { label: "Execução de rotinas", count: 231 },
      { label: "Notificações e alertas", count: 180 },
      { label: "Monitoramento de sistema", count: 101 },
    ],
  },
}

/* ─────────────────────────────────────────────────────────────────
   AgentListPanel
───────────────────────────────────────────────────────────────── */

function AgentListPanel({
  agents,
  selectedId,
  onSelect,
}: {
  agents: AgentConfig[]
  selectedId: string
  onSelect: (id: string) => void
}) {
  return (
    <div className="flex w-56 shrink-0 flex-col border-r border-border bg-background overflow-hidden">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Agentes</span>
        </div>
        <button
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Novo agente"
        >
          <Plus className="size-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {agents.map((agent) => {
          const cfg = STATUS_CONFIG[agent.status]
          const isSelected = agent.id === selectedId
          return (
            <button
              key={agent.id}
              onClick={() => onSelect(agent.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                isSelected ? "bg-muted" : "hover:bg-muted/50",
              )}
            >
              <div className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
                {agent.name[0]}
                <span className={cn("absolute -bottom-0.5 -right-0.5 size-2 rounded-full ring-2 ring-background", cfg.dot)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{agent.name}</p>
                <p className="text-[11px] text-muted-foreground">{agent.role}</p>
              </div>
              {isSelected && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
            </button>
          )
        })}
      </div>

      <div className="border-t border-border p-2">
        <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Plus className="size-4 shrink-0" />
          Novo agente
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   AgentConfigPanel
───────────────────────────────────────────────────────────────── */

function SkillToggle({
  skill,
  onToggle,
}: {
  skill: { id: string; label: string; enabled: boolean }
  onToggle: (id: string) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3">
      <div className="flex items-center gap-2.5">
        <Zap className="size-3.5 text-muted-foreground shrink-0" />
        <p className="text-sm text-foreground">{skill.label}</p>
      </div>
      <button
        role="switch"
        aria-checked={skill.enabled}
        onClick={() => onToggle(skill.id)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          skill.enabled ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-4 w-4 rounded-full bg-primary-foreground shadow-sm transition-transform",
            skill.enabled ? "translate-x-4" : "translate-x-0",
          )}
        />
      </button>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   AgentActivityPanel
───────────────────────────────────────────────────────────────── */

function AgentActivityPanel({ agent }: { agent: AgentConfig }) {
  const activity = AGENT_ACTIVITY[agent.id]

  const actionStatusIcon = {
    done: <CheckCircle2 className="size-3.5 text-emerald-400" />,
    running: <Loader2 className="size-3.5 animate-spin text-violet-400" />,
    error: <span className="size-3.5 text-destructive font-bold text-xs">!</span>,
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-2xl space-y-8 p-6">
        {/* Current task */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <Activity className="size-4 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Status atual</h2>
              <p className="text-xs text-muted-foreground">O que o agente está fazendo agora.</p>
            </div>
          </div>
          {activity?.currentTask ? (
            <div className="flex items-start gap-3 rounded-lg border border-violet-400/30 bg-violet-400/5 px-4 py-3">
              <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-violet-400" />
              <div>
                <p className="text-sm font-medium text-foreground">{activity.currentTask.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {activity.currentTask.channel} · {activity.currentTask.elapsed} em andamento
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
              <span className="size-2 shrink-0 rounded-full bg-emerald-400" />
              <p className="text-sm text-muted-foreground">Ocioso — aguardando nova tarefa</p>
            </div>
          )}
        </section>

        {/* Metrics */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <TrendingUp className="size-4 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Desempenho</h2>
              <p className="text-xs text-muted-foreground">Métricas dos últimos 30 dias.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {activity?.metrics.map((m) => (
              <div key={m.label} className="flex flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3">
                <p className="text-[11px] text-muted-foreground">{m.label}</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-bold text-foreground">{m.value}</span>
                  {m.trend === "up" && <span className="text-[10px] text-emerald-400">▲</span>}
                  {m.trend === "down" && <span className="text-[10px] text-amber-400">▼</span>}
                </div>
                <p className="text-[10px] text-muted-foreground">{m.sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Recent actions */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <Clock className="size-4 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Ações recentes</h2>
              <p className="text-xs text-muted-foreground">Últimas execuções registradas.</p>
            </div>
          </div>
          <div className="space-y-0 overflow-hidden rounded-lg border border-border">
            {activity?.recentActions.map((a, i) => (
              <div
                key={i}
                className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0"
              >
                {actionStatusIcon[a.status]}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-foreground">{a.action}</p>
                  <p className="text-[11px] text-muted-foreground">{a.channel}</p>
                </div>
                <span className="shrink-0 text-[11px] text-muted-foreground">{a.time}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Skills usage */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
              <Zap className="size-4 text-muted-foreground" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Uso de skills</h2>
              <p className="text-xs text-muted-foreground">Execuções por skill nos últimos 30 dias.</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {activity?.skillsUsed.map((s) => {
              const max = Math.max(...(activity?.skillsUsed ?? []).map((x) => x.count))
              return (
                <div key={s.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="font-medium tabular-nums text-foreground">{s.count}×</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${(s.count / max) * 100}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   AgentConfigPanel
───────────────────────────────────────────────────────────────── */

function AgentConfigPanel({ agent }: { agent: AgentConfig }) {
  const [config, setConfig] = React.useState(agent)
  const [tab, setTab] = React.useState<"config" | "activity">("config")

  // Reset when agent changes
  React.useEffect(() => {
    setConfig(agent)
    setTab("config")
  }, [agent])

  function toggleSkill(id: string) {
    setConfig((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    }))
  }

  function toggleChannel(ch: string) {
    setConfig((prev) => ({
      ...prev,
      channels: prev.channels.includes(ch)
        ? prev.channels.filter((c) => c !== ch)
        : [...prev.channels, ch],
    }))
  }

  const statusCfg = STATUS_CONFIG[config.status]

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-3">
          <div className="relative flex size-8 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
            {config.name[0]}
            <span className={cn("absolute -bottom-0.5 -right-0.5 size-2 rounded-full ring-2 ring-background", statusCfg.dot)} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">{config.name}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{config.role}</span>
            <span className={cn("text-[11px] font-medium", statusCfg.text)}>· {statusCfg.label}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setConfig((p) => ({ ...p, status: p.status === "active" ? "disabled" : "active" }))}
            className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {config.status === "active" ? (
              <ToggleLeft className="size-3.5" />
            ) : (
              <ToggleRight className="size-3.5" />
            )}
            {config.status === "active" ? "Desativar" : "Ativar"}
          </button>
          <button className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/80">
            <Save className="size-3.5" />
            Salvar
          </button>
        </div>
      </header>

      {/* Tab bar */}
      <div className="flex shrink-0 border-b border-border">
        {(["config", "activity"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-5 py-2.5 text-xs font-medium transition-colors",
              tab === t
                ? "border-b-2 border-primary text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t === "config" ? "Configuração" : "Atividade"}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === "activity" ? (
        <AgentActivityPanel agent={config} />
      ) : (
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl space-y-8 p-6">
          {/* ── Identidade ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Bot className="size-4 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Identidade</h2>
                <p className="text-xs text-muted-foreground">Nome, função e descrição do agente.</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted text-2xl font-bold text-foreground">
                {config.name[0]}
              </div>
              <button className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                Alterar avatar
              </button>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-foreground">Nome</p>
              </div>
              <input
                value={config.name}
                onChange={(e) => setConfig((p) => ({ ...p, name: e.target.value }))}
                className="h-9 flex-1 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-foreground">Função / Cargo</p>
              </div>
              <input
                value={config.role}
                onChange={(e) => setConfig((p) => ({ ...p, role: e.target.value }))}
                className="h-9 flex-1 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-foreground">Descrição</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Aparece na listagem de agentes.</p>
              </div>
              <textarea
                value={config.description}
                onChange={(e) => setConfig((p) => ({ ...p, description: e.target.value }))}
                rows={2}
                className="flex-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors resize-none"
              />
            </div>
          </section>

          {/* ── Instruções ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Settings className="size-4 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Instruções do sistema</h2>
                <p className="text-xs text-muted-foreground">Define o comportamento e as regras do agente.</p>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-1.5">
                <span className="text-[11px] font-medium text-muted-foreground">System prompt</span>
                <span className="text-[10px] text-muted-foreground">{config.systemPrompt.length} chars</span>
              </div>
              <textarea
                value={config.systemPrompt}
                onChange={(e) => setConfig((p) => ({ ...p, systemPrompt: e.target.value }))}
                rows={12}
                className="w-full bg-transparent px-4 py-3 font-mono text-xs text-foreground focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </section>

          {/* ── Ferramentas & Skills ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Zap className="size-4 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Ferramentas & Skills</h2>
                <p className="text-xs text-muted-foreground">Habilite as ferramentas que este agente pode usar.</p>
              </div>
            </div>
            <div className="space-y-2">
              {config.skills.map((skill) => (
                <SkillToggle key={skill.id} skill={skill} onToggle={toggleSkill} />
              ))}
            </div>
          </section>

          {/* ── Canais vinculados ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Sliders className="size-4 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Canais vinculados</h2>
                <p className="text-xs text-muted-foreground">
                  O agente monitora e responde nesses canais.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_CHANNELS.map((ch) => {
                const active = config.channels.includes(ch)
                return (
                  <button
                    key={ch}
                    onClick={() => toggleChannel(ch)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors",
                      active
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span className="text-[11px]">#</span>
                    {ch}
                  </button>
                )
              })}
            </div>
          </section>

          {/* ── Limites & Escalação ── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                <Settings className="size-4 text-muted-foreground" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Limites & Escalação</h2>
                <p className="text-xs text-muted-foreground">Defina quando o agente deve escalar e para quem.</p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-foreground">Nível de autonomia</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Quanto o agente age sem confirmação humana.
                </p>
              </div>
              <div className="flex-1 space-y-1.5">
                {(["low", "medium", "high"] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setConfig((p) => ({ ...p, autonomyLevel: level }))}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors",
                      config.autonomyLevel === level
                        ? "border-primary/30 bg-primary/10"
                        : "border-border hover:bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "size-3.5 shrink-0 rounded-full border-2",
                        config.autonomyLevel === level
                          ? "border-primary bg-primary"
                          : "border-muted-foreground",
                      )}
                    />
                    <span
                      className={cn(
                        "text-xs",
                        config.autonomyLevel === level ? "text-foreground font-medium" : "text-muted-foreground",
                      )}
                    >
                      {AUTONOMY_LABELS[level]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-foreground">Limiar de aprovação</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Operações acima desse valor requerem aprovação humana.
                </p>
              </div>
              <input
                value={config.approvalThreshold ?? ""}
                placeholder="Ex: R$ 3M (ou deixe em branco)"
                onChange={(e) =>
                  setConfig((p) => ({ ...p, approvalThreshold: e.target.value || null }))
                }
                className="h-9 flex-1 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
              <div className="sm:w-44 shrink-0">
                <p className="text-sm font-medium text-foreground">Escalar para</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Agente responsável quando houver exceções.
                </p>
              </div>
              <select
                value={config.escalateTo ?? ""}
                onChange={(e) =>
                  setConfig((p) => ({ ...p, escalateTo: e.target.value || null }))
                }
                className="h-9 flex-1 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
              >
                <option value="">Nenhum — escalar para humano</option>
                {ALL_AGENTS.filter((a) => a !== config.name).map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Danger zone */}
          <section>
            <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
              <p className="text-sm font-medium text-destructive">Zona de perigo</p>
              <p className="mt-1 mb-3 text-xs text-muted-foreground">
                Estas ações são irreversíveis. Confirme antes de executar.
              </p>
              <button className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/15">
                Remover agente
              </button>
            </div>
          </section>
        </div>
      </div>
      )}{/* end config tab */}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function AgentsPage() {
  const searchParams = useSearchParams()
  const agentParam = searchParams.get("agent")

  const initialId = agentParam
    ? (AGENTS.find((a) => a.id === agentParam)?.id ?? AGENTS[0].id)
    : AGENTS[0].id

  const [agents] = React.useState(AGENTS)
  const [selectedId, setSelectedId] = React.useState(initialId)

  // Sync when URL param changes (sidebar nav)
  React.useEffect(() => {
    if (agentParam) {
      const found = AGENTS.find((a) => a.id === agentParam)
      if (found) setSelectedId(found.id)
    }
  }, [agentParam])

  const selectedAgent = agents.find((a) => a.id === selectedId) ?? agents[0]

  return (
    <div className="flex h-full overflow-hidden bg-background">
      <AgentListPanel agents={agents} selectedId={selectedId} onSelect={setSelectedId} />
      <AgentConfigPanel key={selectedId} agent={selectedAgent} />
    </div>
  )
}
