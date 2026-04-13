import {
  BarChart3,
  Building2,
  FileSearch,
  Globe,
  Key,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

interface Skill {
  id: string
  name: string
  description: string
  category: string
  icon: React.ElementType
  color: string
  enabled: boolean
  usageCount: number
  agents: string[]
}

const SKILLS: Skill[] = [
  {
    id: "credit-analysis",
    name: "Análise de crédito",
    description: "Consulta bureau de crédito, avalia risco e gera relatório completo de crédito para pessoa física ou jurídica.",
    category: "Crédito",
    icon: Shield,
    color: "text-chart-2 bg-chart-2/10",
    enabled: true,
    usageCount: 142,
    agents: ["Jordan"],
  },
  {
    id: "portfolio-report",
    name: "Relatório de portfólio",
    description: "Consolida dados de todas as operações ativas e gera dashboard com KPIs e tendências de portfólio.",
    category: "Portfólio",
    icon: BarChart3,
    color: "text-chart-1 bg-chart-1/10",
    enabled: true,
    usageCount: 58,
    agents: ["Alex", "Jordan"],
  },
  {
    id: "market-intel",
    name: "Inteligência de mercado",
    description: "Coleta e processa dados de mercado imobiliário, taxas e indicadores econômicos relevantes.",
    category: "Mercado",
    icon: TrendingUp,
    color: "text-violet-400 bg-violet-400/10",
    enabled: true,
    usageCount: 34,
    agents: ["Alex"],
  },
  {
    id: "document-search",
    name: "Busca em documentos",
    description: "Realiza busca semântica na base de conhecimento e documentos anexados para extrair informações relevantes.",
    category: "Conhecimento",
    icon: FileSearch,
    color: "text-emerald-400 bg-emerald-400/10",
    enabled: true,
    usageCount: 97,
    agents: ["Jordan", "Maya", "Sam"],
  },
  {
    id: "send-email",
    name: "Enviar e-mail",
    description: "Compõe e envia e-mails para clientes e parceiros com base no contexto da tarefa.",
    category: "Comunicação",
    icon: Mail,
    color: "text-chart-3 bg-chart-3/10",
    enabled: true,
    usageCount: 21,
    agents: ["Sam", "Alex"],
  },
  {
    id: "web-search",
    name: "Busca na web",
    description: "Pesquisa informações atualizadas na internet para complementar análises e relatórios.",
    category: "Pesquisa",
    icon: Globe,
    color: "text-muted-foreground bg-muted",
    enabled: false,
    usageCount: 0,
    agents: [],
  },
  {
    id: "bureau-query",
    name: "Consulta de bureau",
    description: "Consulta diretamente as APIs Serasa e SPC para score, débitos e histórico de pagamentos.",
    category: "Crédito",
    icon: Building2,
    color: "text-chart-4 bg-chart-4/10",
    enabled: true,
    usageCount: 215,
    agents: ["Jordan"],
  },
  {
    id: "chat-synthesis",
    name: "Síntese conversacional",
    description: "Resume e sintetiza conversas longas, extraindo decisões, pendências e próximos passos.",
    category: "Produtividade",
    icon: MessageSquare,
    color: "text-muted-foreground bg-muted",
    enabled: true,
    usageCount: 43,
    agents: ["Alex", "Sam"],
  },
  {
    id: "ai-scoring",
    name: "Score proprietário Liquid",
    description: "Modelo de scoring próprio que combina dados de bureau com histórico interno para análises aprimoradas.",
    category: "Crédito",
    icon: Sparkles,
    color: "text-violet-400 bg-violet-400/10",
    enabled: false,
    usageCount: 0,
    agents: [],
  },
]

const CATEGORIES = ["Todos", ...Array.from(new Set(SKILLS.map((s) => s.category)))]

/* ─────────────────────────────────────────────────────────────────
   Page (server component — no interactivity needed for shell)
───────────────────────────────────────────────────────────────── */

export default function SkillsPage() {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <Key className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Skills</span>
          <span className="text-xs text-muted-foreground">
            ({SKILLS.filter((s) => s.enabled).length} ativas de {SKILLS.length})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5">
            <Search className="size-3.5 text-muted-foreground" />
            <input
              placeholder="Buscar skill…"
              className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none w-36"
            />
          </div>
          <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
            <Plus className="size-3.5" />
            Instalar skill
          </button>
        </div>
      </header>

      {/* Category filter */}
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-border px-6 py-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={cn(
              "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              cat === "Todos"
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SKILLS.map((skill) => {
            const Icon = skill.icon
            return (
              <div
                key={skill.id}
                className={cn(
                  "flex flex-col gap-3 rounded-lg border bg-card p-4 transition-colors",
                  skill.enabled
                    ? "border-border hover:border-border/80"
                    : "border-border/50 opacity-60",
                )}
              >
                {/* Icon + name */}
                <div className="flex items-start gap-3">
                  <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-md", skill.color)}>
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-card-foreground">{skill.name}</p>
                    <span className="text-[11px] text-muted-foreground">{skill.category}</span>
                  </div>
                  {/* Toggle */}
                  <div className={cn(
                    "shrink-0 flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer",
                    skill.enabled
                      ? "bg-emerald-400/15 text-emerald-400"
                      : "bg-muted text-muted-foreground",
                  )}>
                    <Zap className="size-3.5" />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed flex-1">{skill.description}</p>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-border pt-2.5">
                  <div className="flex items-center gap-1.5">
                    {skill.agents.length > 0 ? (
                      <>
                        <div className="flex -space-x-1">
                          {skill.agents.slice(0, 3).map((a, i) => (
                            <span key={i} className="flex size-5 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-foreground ring-1 ring-card">
                              {a[0]}
                            </span>
                          ))}
                        </div>
                        <span className="text-[11px] text-muted-foreground">{skill.agents.join(", ")}</span>
                      </>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">Sem agentes</span>
                    )}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {skill.usageCount > 0 ? `${skill.usageCount}× usado` : "Não usado"}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
