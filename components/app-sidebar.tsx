"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  Bell,
  Check,
  ChevronDown,
  FolderOpen,
  Hash,
  HelpCircle,
  Inbox,
  Key,
  LayoutDashboard,
  Mail,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  PencilLine,
  Plug,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sparkles,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/components/sidebar-context"
import { ThemeToggle } from "@/components/theme-toggle"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

const WORKSPACES = [
  { id: "lq-prod", name: "Liquid Corp", initial: "L", role: "Owner" },
  { id: "lq-dev", name: "Liquid Dev", initial: "D", role: "Admin" },
  { id: "lq-staging", name: "Staging", initial: "S", role: "Member" },
]

const USERS = [
  { id: "pedro", name: "Pedro Maia", email: "pedro@liquid.com.br", initial: "P" },
  { id: "ana", name: "Ana Lima", email: "ana@liquid.com.br", initial: "A" },
]

const NOTIFICATIONS = [
  {
    id: "n1",
    type: "approval" as const,
    title: "Aprovação necessária",
    body: "Jordan solicitou aprovação para operação de R$\u00a03,4\u00a0M — Construtora Horizonte.",
    time: "há 2 min",
    unread: true,
  },
  {
    id: "n2",
    type: "mention" as const,
    title: "Menção em #operations",
    body: "Alex mencionou você na análise de portfólio Q1.",
    time: "há 45 min",
    unread: true,
  },
  {
    id: "n3",
    type: "system" as const,
    title: "Rotina concluída",
    body: "Análise diária de portfólio finalizada com sucesso.",
    time: "há 2h",
    unread: false,
  },
]

/* ─────────────────────────────────────────────────────────────────
   Tooltip
───────────────────────────────────────────────────────────────── */

function SidebarTooltip({
  label,
  children,
  show,
}: {
  label: string
  children: React.ReactNode
  show: boolean
}) {
  const [visible, setVisible] = React.useState(false)
  if (!show) return <>{children}</>
  return (
    <div
      className="relative flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg ring-1 ring-border">
          {label}
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   SidebarHeader — workspace switcher merged into header
───────────────────────────────────────────────────────────────── */

function SidebarHeader({
  collapsed,
  onToggle,
}: {
  collapsed: boolean
  onToggle: () => void
}) {
  const [wsOpen, setWsOpen] = React.useState(false)
  const [activeId, setActiveId] = React.useState(WORKSPACES[0].id)
  const ref = React.useRef<HTMLDivElement>(null)
  const active = WORKSPACES.find((w) => w.id === activeId) ?? WORKSPACES[0]

  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setWsOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        "relative flex h-12 shrink-0 items-center",
        collapsed ? "justify-between px-1.5 gap-0.5" : "gap-1 px-2",
      )}
    >
      {/* Workspace switcher button */}
      <SidebarTooltip label={active.name} show={collapsed}>
        <button
          onClick={() => setWsOpen((p) => !p)}
          className={cn(
            "flex items-center gap-2 rounded-lg text-left transition-colors",
            "hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
            collapsed ? "size-8 justify-center p-1" : "min-w-0 flex-1 px-1.5 py-1.5",
            wsOpen && "bg-sidebar-accent",
          )}
          aria-expanded={wsOpen}
          aria-haspopup="listbox"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-semibold text-primary-foreground">
            {active.initial}
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-sidebar-foreground">
                {active.name}
              </span>
              <ChevronDown
                className={cn(
                  "size-3.5 shrink-0 text-sidebar-foreground/50 transition-transform duration-200",
                  wsOpen && "rotate-180",
                )}
              />
            </>
          )}
        </button>
      </SidebarTooltip>

      {/* Right buttons */}
      <div className="flex shrink-0 items-center gap-0.5">
        {!collapsed && (
          <button
            aria-label="Search"
            className="flex size-7 items-center justify-center rounded-md text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <Search className="size-4" />
          </button>
        )}
        <button
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-7 items-center justify-center rounded-md text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
      </div>

      {/* Workspace dropdown */}
      {wsOpen && (
        <div
          className={cn(
            "absolute z-50 min-w-[220px] rounded-lg border border-border bg-popover p-1 shadow-xl",
            collapsed ? "left-full top-0 ml-2" : "left-2 top-full mt-1",
          )}
          role="listbox"
        >
          <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Workspaces
          </p>
          {WORKSPACES.map((ws) => (
            <button
              key={ws.id}
              role="option"
              aria-selected={ws.id === activeId}
              onClick={() => {
                setActiveId(ws.id)
                setWsOpen(false)
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-none"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[11px] font-semibold text-foreground">
                {ws.initial}
              </span>
              <span className="flex-1 truncate text-[13px] text-popover-foreground">{ws.name}</span>
              {ws.id === activeId && <Check className="size-3.5 shrink-0 text-primary" />}
            </button>
          ))}
          <div className="my-1 border-t border-border" />
          <button className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none">
            <Plus className="size-4 shrink-0" />
            Create workspace
          </button>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   NavItem
───────────────────────────────────────────────────────────────── */

function NavItem({
  href,
  icon: Icon,
  label,
  badge,
  tag,
  collapsed,
  exact,
}: {
  href: string
  icon: React.ElementType
  label: string
  badge?: number
  tag?: "beta"
  collapsed?: boolean
  exact?: boolean
}) {
  const pathname = usePathname()
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/")

  return (
    <SidebarTooltip label={label} show={!!collapsed}>
      <Link
        href={href}
        className={cn(
          "relative flex w-full items-center rounded-lg py-2 text-[13px] transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          collapsed ? "justify-center px-2" : "gap-2.5 px-2.5",
          active
            ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        )}
        aria-current={active ? "page" : undefined}
      >
        <Icon className="size-4 shrink-0" />
        {!collapsed && (
          <>
            <span className="flex-1 truncate">{label}</span>
            {badge !== undefined && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-semibold text-white leading-none">
                {badge}
              </span>
            )}
            {tag === "beta" && (
              <span className="rounded-sm bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500 leading-none">
                Beta
              </span>
            )}
          </>
        )}
        {collapsed && badge !== undefined && (
          <span className="absolute right-1.5 top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-blue-500 px-0.5 text-[9px] font-bold text-white leading-none">
            {badge}
          </span>
        )}
      </Link>
    </SidebarTooltip>
  )
}

/* ─────────────────────────────────────────────────────────────────
   SidebarSection
───────────────────────────────────────────────────────────────── */

function SidebarSection({
  label,
  href,
  children,
  collapsed,
}: {
  label: string
  href?: string
  children: React.ReactNode
  collapsed?: boolean
}) {
  const pathname = usePathname()
  return (
    <div className="flex flex-col gap-0.5">
      {!collapsed && (
        href ? (
          <Link
            href={href}
            className={cn(
              "mb-0.5 px-2 text-[10px] font-semibold uppercase tracking-wider transition-colors select-none",
              pathname === href
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        ) : (
          <p className="mb-0.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground select-none">
            {label}
          </p>
        )
      )}
      {collapsed && <div className="mx-2 my-1 border-t border-sidebar-border" />}
      {children}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   ChannelItem
───────────────────────────────────────────────────────────────── */

type OnlineStatus = "online" | "busy" | "offline"

function ChannelItem({
  name,
  isAI,
  status,
  badge,
  collapsed,
}: {
  name: string
  isAI?: boolean
  status?: OnlineStatus
  badge?: number
  collapsed?: boolean
}) {
  const pathname = usePathname()
  const href = `/channels/${name}`
  const active = pathname === href

  const statusColor: Record<OnlineStatus, string> = {
    online: "bg-emerald-400",
    busy: "bg-amber-400",
    offline: "bg-sidebar-foreground/30",
  }

  return (
    <SidebarTooltip label={(isAI ? "✦ " : "# ") + name} show={!!collapsed}>
      <Link
        href={href}
        className={cn(
          "group flex w-full items-center rounded-md py-1.5 text-left text-[13px] transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          collapsed ? "justify-center px-2" : "gap-2 px-2",
          active
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent",
        )}
      >
        <span className="relative flex size-4 shrink-0 items-center justify-center">
          {isAI ? (
            <Sparkles className="size-3.5 text-violet-400" />
          ) : (
            <Hash
              className={cn(
                "size-3.5",
                active
                  ? "text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/60 group-hover:text-sidebar-accent-foreground",
              )}
            />
          )}
          {status && !isAI && (
            <span
              className={cn(
                "absolute -bottom-0.5 -right-0.5 size-1.5 rounded-full ring-1 ring-sidebar",
                statusColor[status],
              )}
            />
          )}
        </span>
        {!collapsed && (
          <>
            <span
              className={cn(
                "flex-1 truncate",
                active
                  ? "text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 group-hover:text-sidebar-accent-foreground",
              )}
            >
              {name}
            </span>
            {badge !== undefined && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-semibold text-white leading-none">
                {badge}
              </span>
            )}
          </>
        )}
      </Link>
    </SidebarTooltip>
  )
}

/* ─────────────────────────────────────────────────────────────────
   AgentItem
───────────────────────────────────────────────────────────────── */

const ROLE_INITIALS: Record<string, string> = {
  CEO: "C",
  CTO: "T",
  CFO: "F",
  Ops: "O",
}

function AgentItem({
  role,
  agentName,
  collapsed,
}: {
  role: string
  agentName: string
  collapsed?: boolean
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const href = `/agents?agent=${agentName.toLowerCase()}`
  const active = pathname === "/agents" && searchParams.get("agent") === agentName.toLowerCase()

  return (
    <SidebarTooltip label={`${role} — ${agentName}`} show={!!collapsed}>
      <Link
        href={href}
        className={cn(
          "flex w-full items-center rounded-md py-1.5 text-left transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          collapsed ? "justify-center px-2" : "gap-2 px-2",
          active
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "hover:bg-sidebar-accent",
        )}
      >
        <span
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold",
            active
              ? "bg-sidebar-primary-foreground/15 text-sidebar-primary-foreground"
              : "bg-sidebar-accent text-sidebar-foreground/70",
          )}
        >
          {ROLE_INITIALS[role] ?? role[0]}
        </span>
        {!collapsed && (
          <>
            <span
              className={cn(
                "text-[13px] font-medium",
                active ? "text-sidebar-primary-foreground" : "text-sidebar-foreground",
              )}
            >
              {role}
            </span>
            <span
              className={cn(
                "ml-auto truncate text-[12px]",
                active ? "text-sidebar-primary-foreground/70" : "text-sidebar-foreground/60",
              )}
            >
              {agentName}
            </span>
          </>
        )}
      </Link>
    </SidebarTooltip>
  )
}

/* ─────────────────────────────────────────────────────────────────
   NotificationsPopover
───────────────────────────────────────────────────────────────── */

function NotificationsPopover({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [notifications, setNotifications] = React.useState(NOTIFICATIONS)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const unreadCount = notifications.filter((n) => n.unread).length

  function markRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    )
  }

  return (
    // No `relative` here — popover positions relative to the UserFooter container
    <div ref={ref}>
      <button
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className="relative flex size-7 items-center justify-center rounded-md text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-3 min-w-3 items-center justify-center rounded-full bg-blue-500 px-0.5 text-[8px] font-bold text-white leading-none">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className={cn(
            "absolute z-50 w-72 overflow-hidden rounded-lg border border-border bg-popover shadow-xl",
            collapsed ? "left-full bottom-0 ml-2" : "bottom-full left-0 mb-2",
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <p className="text-sm font-semibold text-popover-foreground">Notificações</p>
            {unreadCount > 0 && (
              <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-medium text-blue-500">
                {unreadCount} novas
              </span>
            )}
          </div>

          {/* List */}
          <div className="max-h-64 overflow-y-auto">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  "flex gap-3 border-b border-border/60 p-3 last:border-0 transition-colors cursor-pointer hover:bg-accent/50",
                  n.unread && "bg-primary/[0.04]",
                )}
                onClick={() => markRead(n.id)}
              >
                {/* Type icon */}
                <div
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                    n.type === "approval" && "bg-amber-400/15 text-amber-400",
                    n.type === "mention" && "bg-primary/15 text-primary",
                    n.type === "system" && "bg-muted text-muted-foreground",
                  )}
                >
                  {n.type === "approval" ? "!" : n.type === "mention" ? "@" : "·"}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-popover-foreground">{n.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{n.body}</p>

                  {/* Approval inline actions */}
                  {n.type === "approval" && n.unread && (
                    <div className="mt-2 flex gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          markRead(n.id)
                        }}
                        className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-400 transition-colors hover:bg-emerald-500/30"
                      >
                        Aprovar
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          markRead(n.id)
                        }}
                        className="rounded bg-destructive/15 px-2 py-0.5 text-[10px] font-medium text-destructive transition-colors hover:bg-destructive/25"
                      >
                        Rejeitar
                      </button>
                    </div>
                  )}

                  <p className="mt-1.5 text-[10px] text-muted-foreground">{n.time}</p>
                </div>

                {/* Unread dot */}
                {n.unread && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-border p-2">
            <Link
              href="/inbox"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-1 rounded-md py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              Ver todos no Inbox →
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   HelpModal
───────────────────────────────────────────────────────────────── */

function HelpModal({ onClose }: { onClose: () => void }) {
  React.useEffect(() => {
    function handler(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative mx-4 w-full max-w-lg rounded-2xl border border-border bg-popover p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>

        {/* Header */}
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary">
            <span className="text-base font-bold text-primary-foreground">L</span>
          </div>
          <div>
            <h2 className="text-base font-semibold text-popover-foreground">Liquid — Central de Ajuda</h2>
            <p className="text-xs text-muted-foreground">Plataforma de inteligência de crédito imobiliário</p>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-4 text-sm">
          <div>
            <h3 className="mb-1.5 font-medium text-popover-foreground">O que é o Liquid?</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">
              O Liquid é um workspace de IA para equipes de crédito imobiliário. Ele conecta agentes inteligentes, políticas de crédito e integrações com bureaus para automatizar análises, aprovações e operações do dia a dia.
            </p>
          </div>

          <div>
            <h3 className="mb-2 font-medium text-popover-foreground">Como funciona?</h3>
            <div className="space-y-2">
              {[
                { step: "1", title: "Crie uma Tarefa", desc: "Descreva o que você precisa em linguagem natural — ex: \"Analise o crédito da Construtora X\"." },
                { step: "2", title: "Agentes trabalham", desc: "Os agentes consultam bureaus, aplicam políticas e geram artefatos automaticamente." },
                { step: "3", title: "Revise e aprove", desc: "Operações acima dos limiares chegam ao seu Inbox para aprovação humana." },
              ].map((item) => (
                <div key={item.step} className="flex gap-3">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-xs font-medium text-popover-foreground">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-muted/50 p-3">
            <p className="mb-1 text-xs font-medium text-popover-foreground">Atalhos de teclado</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span><kbd className="rounded bg-border px-1 py-0.5 font-mono text-[10px]">⌘ Enter</kbd> Enviar mensagem</span>
              <span><kbd className="rounded bg-border px-1 py-0.5 font-mono text-[10px]">/</kbd> Invocar skill</span>
              <span><kbd className="rounded bg-border px-1 py-0.5 font-mono text-[10px]">Esc</kbd> Fechar modal</span>
            </div>
          </div>
        </div>

        {/* Support email */}
        <div className="mt-5 border-t border-border pt-4">
          <p className="mb-2 text-xs text-muted-foreground">Precisa de ajuda?</p>
          <a
            href="mailto:suporte@liquid.com.br"
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-medium text-popover-foreground transition-colors hover:bg-muted"
          >
            <Mail className="size-4 text-muted-foreground" />
            suporte@liquid.com.br
          </a>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   UserFooter
───────────────────────────────────────────────────────────────── */

function UserFooter({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = React.useState(false)
  const [helpOpen, setHelpOpen] = React.useState(false)
  const [activeId, setActiveId] = React.useState(USERS[0].id)
  const ref = React.useRef<HTMLDivElement>(null)
  const active = USERS.find((u) => u.id === activeId) ?? USERS[0]

  React.useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <>
      <div
        ref={ref}
        className="relative flex items-center gap-1 border-t border-sidebar-border px-2 py-2"
      >
        <SidebarTooltip label={active.name} show={collapsed}>
          <button
            onClick={() => setOpen((p) => !p)}
            aria-expanded={open}
            aria-haspopup="menu"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-md p-1 text-left transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[12px] font-semibold text-primary-foreground">
              {active.initial}
            </span>
            {!collapsed && (
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[12px] font-medium text-sidebar-foreground leading-tight">
                  {active.name}
                </span>
                <span className="truncate text-[11px] text-sidebar-foreground/60 leading-tight">
                  {active.email}
                </span>
              </span>
            )}
          </button>
        </SidebarTooltip>

        {!collapsed && (
          <div className="flex shrink-0 items-center gap-0.5">
            <ThemeToggle iconOnly />
            <NotificationsPopover collapsed={collapsed} />
            <SidebarTooltip label="Ajuda" show={false}>
              <button
                aria-label="Help"
                onClick={() => setHelpOpen(true)}
                className="flex size-7 items-center justify-center rounded-md text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              >
                <HelpCircle className="size-4" />
              </button>
            </SidebarTooltip>
          </div>
        )}

        {/* User dropdown */}
        {open && (
          <div
            className={cn(
              "absolute z-50 min-w-[200px] rounded-lg border border-border bg-popover p-1 shadow-xl",
              collapsed ? "left-full bottom-0 ml-2" : "bottom-full left-0 mb-2",
            )}
            role="menu"
          >
            <p className="px-2 pb-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Switch user
            </p>
            {USERS.map((u) => (
              <button
                key={u.id}
                role="menuitem"
                onClick={() => {
                  setActiveId(u.id)
                  setOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent focus-visible:outline-none"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-foreground">
                  {u.initial}
                </span>
                <span className="flex-1 text-[13px] text-popover-foreground">{u.name}</span>
                {u.id === activeId && <Check className="size-3.5 shrink-0 text-primary" />}
              </button>
            ))}
            <div className="my-1 border-t border-border" />
            <button
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none"
            >
              Manage account
            </button>
            <button
              role="menuitem"
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none"
            >
              Sign out
            </button>
          </div>
        )}
      </div>

      {/* Help modal rendered outside footer to cover full screen */}
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
    </>
  )
}

/* ─────────────────────────────────────────────────────────────────
   AppSidebar
───────────────────────────────────────────────────────────────── */

export function AppSidebar() {
  const { isCollapsed, toggle } = useSidebar()

  return (
    <aside
      className={cn(
        "relative flex h-screen shrink-0 flex-col bg-sidebar border-r border-sidebar-border sidebar-transition overflow-visible",
        isCollapsed ? "w-[64px]" : "w-[260px]",
      )}
    >
      {/* Header — workspace switcher */}
      <SidebarHeader collapsed={isCollapsed} onToggle={toggle} />

      {/* Nova Tarefa */}
      <div className="px-2 pb-2 pt-1 shrink-0">
        <SidebarTooltip label="Nova Tarefa" show={isCollapsed}>
          <Link
            href="/tasks"
            className={cn(
              "group flex w-full items-center rounded-md py-1.5 text-[13px] text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors",
              isCollapsed ? "justify-center px-2" : "gap-2 px-2",
            )}
          >
            <PencilLine className="size-4 shrink-0" />
            {!isCollapsed && (
              <>
                <span className="flex-1">Nova Tarefa</span>
                <span className="flex size-5 items-center justify-center rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="size-3.5" />
                </span>
              </>
            )}
          </Link>
        </SidebarTooltip>
      </div>

      {/* Scrollable nav */}
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 pb-2 sidebar-scroll">
        {/* Primary nav */}
        <div className="flex flex-col gap-0.5">
          <NavItem href="/" icon={LayoutDashboard} label="Dashboard" exact collapsed={isCollapsed} />
          <NavItem href="/tasks" icon={MessageSquare} label="Tasks" collapsed={isCollapsed} />
          <NavItem href="/inbox" icon={Inbox} label="Inbox" badge={1} collapsed={isCollapsed} />
          <NavItem href="/routines" icon={RefreshCw} label="Routines" tag="beta" collapsed={isCollapsed} />
        </div>

        {/* CHANNELS */}
        <SidebarSection label="Channels" href="/channels" collapsed={isCollapsed}>
          <ChannelItem name="general" status="online" collapsed={isCollapsed} />
          <ChannelItem name="operations" status="busy" badge={3} collapsed={isCollapsed} />
          <ChannelItem name="liquidez-001" isAI collapsed={isCollapsed} />
        </SidebarSection>

        {/* AGENTS */}
        <SidebarSection label="Agents" href="/agents" collapsed={isCollapsed}>
          <AgentItem role="CEO" agentName="Alex" collapsed={isCollapsed} />
          <AgentItem role="CTO" agentName="Maya" collapsed={isCollapsed} />
          <AgentItem role="CFO" agentName="Jordan" collapsed={isCollapsed} />
          <AgentItem role="Ops" agentName="Sam" collapsed={isCollapsed} />
        </SidebarSection>

        {/* COMPANY */}
        <SidebarSection label="Company" collapsed={isCollapsed}>
          <NavItem href="/skills" icon={Key} label="Skills" collapsed={isCollapsed} />
          <NavItem href="/files" icon={FolderOpen} label="Files & Knowledge" collapsed={isCollapsed} />
          <NavItem href="/policies" icon={Shield} label="Policies" collapsed={isCollapsed} />
          <NavItem href="/connectors" icon={Plug} label="Connectors" collapsed={isCollapsed} />
          <NavItem href="/settings" icon={Settings} label="Settings" collapsed={isCollapsed} />
        </SidebarSection>
      </div>

      {/* Footer */}
      <UserFooter collapsed={isCollapsed} />
    </aside>
  )
}
