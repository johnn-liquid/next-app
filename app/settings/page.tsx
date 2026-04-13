"use client"

import * as React from "react"
import {
  Bell,
  Building2,
  Globe,
  Key,
  Lock,
  Settings,
  Shield,
  User,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Shared field components
───────────────────────────────────────────────────────────────── */

function Field({
  label,
  description,
  children,
}: {
  label: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-6">
      <div className="sm:w-52 shrink-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}

function Input({ value, placeholder }: { value?: string; placeholder?: string }) {
  return (
    <input
      defaultValue={value}
      placeholder={placeholder}
      className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
    />
  )
}

function Select({ options, value }: { options: string[]; value?: string }) {
  return (
    <select
      defaultValue={value}
      className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  )
}

function Toggle({ label, description, defaultOn }: { label: string; description?: string; defaultOn?: boolean }) {
  const [on, setOn] = React.useState(!!defaultOn)
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={on}
        onClick={() => setOn((p) => !p)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          on ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-4 w-4 rounded-full bg-primary-foreground shadow-sm transition-transform",
            on ? "translate-x-4" : "translate-x-0",
          )}
        />
      </button>
    </div>
  )
}

function SectionHeader({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description?: string }) {
  return (
    <div className="flex items-center gap-3 pb-4 border-b border-border">
      <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Tabs
───────────────────────────────────────────────────────────────── */

type SettingsTab = "profile" | "workspace" | "notifications" | "security" | "api"

const TABS: { key: SettingsTab; icon: React.ElementType; label: string }[] = [
  { key: "profile", icon: User, label: "Perfil" },
  { key: "workspace", icon: Building2, label: "Workspace" },
  { key: "notifications", icon: Bell, label: "Notificações" },
  { key: "security", icon: Lock, label: "Segurança" },
  { key: "api", icon: Key, label: "API & Tokens" },
]

/* ─────────────────────────────────────────────────────────────────
   Tab Panels
───────────────────────────────────────────────────────────────── */

function ProfilePanel() {
  return (
    <div className="space-y-8">
      <SectionHeader icon={User} title="Perfil" description="Informações da sua conta pessoal." />
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">P</div>
          <button className="rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            Trocar foto
          </button>
        </div>
        <Field label="Nome completo">
          <Input value="Pedro Maia" />
        </Field>
        <Field label="E-mail" description="Usado para login e notificações.">
          <Input value="pedro@liquid.com.br" />
        </Field>
        <Field label="Idioma">
          <Select options={["Português (BR)", "English (US)", "Español"]} value="Português (BR)" />
        </Field>
        <Field label="Fuso horário">
          <Select options={["America/Sao_Paulo (UTC-3)", "America/New_York (UTC-5)", "Europe/London (UTC+0)"]} value="America/Sao_Paulo (UTC-3)" />
        </Field>
      </div>
      <div className="pt-2">
        <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
          Salvar alterações
        </button>
      </div>
    </div>
  )
}

function WorkspacePanel() {
  return (
    <div className="space-y-8">
      <SectionHeader icon={Building2} title="Workspace" description="Configurações da organização Liquid Corp." />
      <div className="space-y-6">
        <Field label="Nome do workspace">
          <Input value="Liquid Corp" />
        </Field>
        <Field label="Identificador único" description="Usado em URLs e integrações. Não pode ser alterado após a criação.">
          <Input value="liquid-corp" />
        </Field>
        <Field label="Moeda padrão" description="Usada em todos os valores financeiros exibidos.">
          <Select options={["BRL — Real brasileiro", "USD — Dólar americano", "EUR — Euro"]} value="BRL — Real brasileiro" />
        </Field>
        <Field label="Locale financeiro" description="Separadores de decimal e milhar.">
          <Select options={["pt-BR (1.234.567,89)", "en-US (1,234,567.89)"]} value="pt-BR (1.234.567,89)" />
        </Field>
        <Field label="Setor">
          <Select options={["Crédito imobiliário", "Crédito geral", "Gestão de portfólio", "Outro"]} value="Crédito imobiliário" />
        </Field>
      </div>
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm font-medium text-destructive">Zona de perigo</p>
        <p className="text-xs text-muted-foreground mt-1 mb-3">Estas ações são irreversíveis. Confirme antes de executar.</p>
        <button className="rounded-lg border border-destructive/40 px-3 py-1.5 text-xs text-destructive hover:bg-destructive/15 transition-colors">
          Excluir workspace
        </button>
      </div>
    </div>
  )
}

function NotificationsPanel() {
  return (
    <div className="space-y-8">
      <SectionHeader icon={Bell} title="Notificações" description="Controle o que aparece no seu Inbox e quando." />
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Inbox</p>
        <Toggle label="Solicitações de aprovação" description="Quando um agente requer sua aprovação para prosseguir." defaultOn />
        <Toggle label="Menções" description="Quando você é mencionado em uma tarefa ou canal." defaultOn />
        <Toggle label="Atualizações de canal" description="Mudanças de status e novos artefatos nos seus canais." defaultOn />
        <Toggle label="Eventos do sistema" description="Conclusões de rotinas, atualizações de conector, etc." />
      </div>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">E-mail</p>
        <Toggle label="Resumo diário" description="Um e-mail diário com o resumo de atividades." />
        <Toggle label="Alertas críticos" description="P0: fraude, política crítica, aprovação urgente." defaultOn />
      </div>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Som e aparência</p>
        <Toggle label="Som de notificação" />
        <Toggle label="Notificações do navegador" />
      </div>
    </div>
  )
}

function SecurityPanel() {
  return (
    <div className="space-y-8">
      <SectionHeader icon={Lock} title="Segurança" description="Gerencie sua autenticação e sessões ativas." />
      <div className="space-y-6">
        <Field label="Senha atual">
          <Input placeholder="••••••••" />
        </Field>
        <Field label="Nova senha">
          <Input placeholder="••••••••" />
        </Field>
        <Field label="Confirmar nova senha">
          <Input placeholder="••••••••" />
        </Field>
        <div>
          <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
            Alterar senha
          </button>
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Autenticação</p>
        <Toggle label="Autenticação de dois fatores (2FA)" description="Requer um código adicional ao fazer login." />
      </div>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sessões ativas</p>
          <button className="text-xs text-destructive hover:underline">Encerrar todas</button>
        </div>
        {[
          { device: "MacBook Pro — Chrome", location: "São Paulo, BR", current: true, time: "Agora" },
          { device: "iPhone 15 — Safari", location: "São Paulo, BR", current: false, time: "há 2h" },
        ].map((s, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3">
            <div>
              <p className="text-sm text-foreground">{s.device}</p>
              <p className="text-xs text-muted-foreground">{s.location} · {s.time}</p>
            </div>
            {s.current ? (
              <span className="rounded-sm bg-emerald-400/15 px-2 py-0.5 text-[10px] font-medium text-emerald-400">Atual</span>
            ) : (
              <button className="text-xs text-destructive hover:underline">Encerrar</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function ApiPanel() {
  return (
    <div className="space-y-8">
      <SectionHeader icon={Key} title="API & Tokens" description="Gerencie chaves de acesso para integrações externas." />
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-card-foreground">Tokens de API</p>
          <button className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
            <Key className="size-3.5" />
            Gerar token
          </button>
        </div>
        {[
          { name: "Integração ERP", created: "15/03/2026", lastUsed: "hoje", scopes: ["read:credit", "write:tasks"] },
          { name: "Dashboard externo", created: "02/02/2026", lastUsed: "há 3 dias", scopes: ["read:portfolio"] },
        ].map((token, i) => (
          <div key={i} className="flex items-start justify-between gap-4 border-t border-border py-3 first:border-0">
            <div>
              <p className="text-sm font-medium text-card-foreground">{token.name}</p>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {token.scopes.map((s) => (
                  <span key={s} className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{s}</span>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">Criado em {token.created} · Usado {token.lastUsed}</p>
            </div>
            <button className="shrink-0 text-xs text-destructive hover:underline mt-0.5">Revogar</button>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Webhooks</p>
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <Globe className="size-6 text-muted-foreground mx-auto mb-2 opacity-40" />
          <p className="text-xs text-muted-foreground">Nenhum webhook configurado.</p>
          <button className="mt-2 text-xs text-primary hover:underline">Adicionar webhook</button>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function SettingsPage() {
  const [tab, setTab] = React.useState<SettingsTab>("profile")

  const panels: Record<SettingsTab, React.ReactNode> = {
    profile: <ProfilePanel />,
    workspace: <WorkspacePanel />,
    notifications: <NotificationsPanel />,
    security: <SecurityPanel />,
    api: <ApiPanel />,
  }

  return (
    <div className="flex h-full overflow-hidden bg-background">
      {/* Sidebar nav */}
      <div className="flex w-52 shrink-0 flex-col border-r border-border">
        <div className="flex h-12 items-center gap-2 border-b border-border px-4">
          <Settings className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Settings</span>
        </div>
        <nav className="flex flex-col gap-0.5 p-2">
          {TABS.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                  tab === t.key
                    ? "bg-primary/15 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {t.label}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto border-t border-border p-3">
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2">
            <Shield className="size-3.5 text-muted-foreground" />
            <span className="text-[11px] text-muted-foreground">v4.2 · Plano Business</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-8 max-w-2xl">
          {panels[tab]}
        </div>
      </div>
    </div>
  )
}
