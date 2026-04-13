"use client"

import {
  Activity,
  Clock,
  LayoutDashboard,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  PolarGrid,
  RadialBar,
  RadialBarChart,
  PolarRadiusAxis,
  Label,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

const KPI_CARDS = [
  {
    label: "Portfolio ativo",
    value: "R$ 142,8M",
    delta: "+4,2%",
    trend: "up",
    sub: "vs. mês anterior",
  },
  {
    label: "Operações em análise",
    value: "38",
    delta: "+12",
    trend: "up",
    sub: "últimas 24h",
  },
  {
    label: "Taxa de aprovação",
    value: "73%",
    delta: "-2,1pp",
    trend: "down",
    sub: "últimos 30 dias",
  },
  {
    label: "Tempo médio de análise",
    value: "4,2h",
    delta: "-18min",
    trend: "up",
    sub: "vs. semana passada",
  },
]

const RECENT_OPS = [
  {
    id: "LQ-4821",
    borrower: "Construtora Horizonte",
    value: "R$ 3,4M",
    stage: "Análise de crédito",
    status: "active",
    agent: "Jordan",
  },
  {
    id: "LQ-4820",
    borrower: "Incorporadora Boa Vista",
    value: "R$ 7,1M",
    stage: "Aprovação pendente",
    status: "waiting",
    agent: "Alex",
  },
  {
    id: "LQ-4819",
    borrower: "SPE Rio Claro",
    value: "R$ 1,9M",
    stage: "Documentação",
    status: "active",
    agent: "Maya",
  },
  {
    id: "LQ-4818",
    borrower: "Grupo Terraço",
    value: "R$ 12,0M",
    stage: "Aprovado",
    status: "done",
    agent: "Jordan",
  },
  {
    id: "LQ-4817",
    borrower: "FII Patrimonial",
    value: "R$ 5,5M",
    stage: "Bloqueado — política",
    status: "blocked",
    agent: "Sam",
  },
]

type OpStatus = "active" | "waiting" | "done" | "blocked"

const STATUS_CONFIG: Record<OpStatus, { dot: string; label: string }> = {
  active: { dot: "bg-emerald-400", label: "Ativo" },
  waiting: { dot: "bg-amber-400", label: "Aguardando" },
  done: { dot: "bg-chart-1", label: "Concluído" },
  blocked: { dot: "bg-destructive", label: "Bloqueado" },
}

/* ── Chart data ──────────────────────────────────────────────── */

const portfolioData = [
  { month: "Nov", volume: 118.4, aprovacoes: 89, operacoes: 31 },
  { month: "Dez", volume: 124.1, aprovacoes: 94, operacoes: 28 },
  { month: "Jan", volume: 129.3, aprovacoes: 102, operacoes: 35 },
  { month: "Fev", volume: 133.7, aprovacoes: 97, operacoes: 32 },
  { month: "Mar", volume: 137.0, aprovacoes: 108, operacoes: 38 },
  { month: "Abr", volume: 142.8, aprovacoes: 115, operacoes: 42 },
]

const portfolioConfig: ChartConfig = {
  volume: { label: "Volume (R$ M)", color: "var(--chart-2)" },
  aprovacoes: { label: "Aprovações", color: "var(--chart-1)" },
}

const sectorData = [
  { sector: "Residencial", value: 58, fill: "var(--chart-2)" },
  { sector: "Comercial", value: 22, fill: "var(--chart-3)" },
  { sector: "Industrial", value: 11, fill: "var(--chart-4)" },
  { sector: "FII", value: 9, fill: "var(--chart-5)" },
]

const sectorConfig: ChartConfig = {
  value: { label: "Participação" },
  Residencial: { label: "Residencial", color: "var(--chart-2)" },
  Comercial: { label: "Comercial", color: "var(--chart-3)" },
  Industrial: { label: "Industrial", color: "var(--chart-4)" },
  FII: { label: "FII", color: "var(--chart-5)" },
}

const approvalRateData = [
  { name: "Taxa de aprovação", value: 73, fill: "var(--chart-2)" },
]

const approvalConfig: ChartConfig = {
  aprovacao: { label: "Taxa de aprovação", color: "var(--chart-2)" },
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

export default function DashboardPage() {
  return (
    <div className="flex h-full flex-col overflow-auto bg-background">
      {/* Top bar */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LayoutDashboard className="size-4" />
          <span>Dashboard</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Atualizado agora há pouco</span>
          <Activity className="size-4 text-emerald-400" />
        </div>
      </header>

      {/* Content */}
      <div className="flex flex-col gap-6 p-6">
        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Visão geral</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Inteligência de crédito imobiliário em tempo real
          </p>
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPI_CARDS.map((kpi) => (
            <div
              key={kpi.label}
              className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4"
            >
              <span className="text-xs text-muted-foreground">{kpi.label}</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-card-foreground">
                  {kpi.value}
                </span>
                <span
                  className={
                    kpi.trend === "up"
                      ? "flex items-center gap-0.5 text-xs font-medium text-emerald-500"
                      : "flex items-center gap-0.5 text-xs font-medium text-destructive"
                  }
                >
                  {kpi.trend === "up" ? (
                    <TrendingUp className="size-3" />
                  ) : (
                    <TrendingDown className="size-3" />
                  )}
                  {kpi.delta}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">{kpi.sub}</span>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Portfolio evolution — area chart */}
          <div className="col-span-2 flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
            <div>
              <p className="text-sm font-semibold text-card-foreground">Evolução do portfólio</p>
              <p className="text-xs text-muted-foreground">Volume total e aprovações — últimos 6 meses</p>
            </div>
            <ChartContainer config={portfolioConfig} className="aspect-[16/6]">
              <AreaChart
                data={portfolioData}
                margin={{ left: 0, right: 12, top: 4, bottom: 0 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.5} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  yAxisId="volume"
                  orientation="left"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={4}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `${v}M`}
                  domain={[100, 160]}
                  width={40}
                />
                <ChartTooltip
                  cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <defs>
                  <linearGradient id="fillVolume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-volume)" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="var(--color-volume)" stopOpacity={0.05} />
                  </linearGradient>
                  <linearGradient id="fillAprovacoes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-aprovacoes)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--color-aprovacoes)" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <Area
                  yAxisId="volume"
                  dataKey="volume"
                  type="natural"
                  fill="url(#fillVolume)"
                  stroke="var(--color-volume)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
            {/* Legend */}
            <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-4 rounded-sm" style={{ backgroundColor: "var(--chart-2)" }} />
                Volume (R$ M)
              </div>
            </div>
          </div>

          {/* Sector distribution + Approval rate stacked */}
          <div className="flex flex-col gap-4">
            {/* Radial — approval rate */}
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
              <div>
                <p className="text-sm font-semibold text-card-foreground">Taxa de aprovação</p>
                <p className="text-xs text-muted-foreground">Últimos 30 dias</p>
              </div>
              <ChartContainer config={approvalConfig} className="aspect-square max-h-[160px]">
                <RadialBarChart
                  data={approvalRateData}
                  startAngle={0}
                  endAngle={262}
                  innerRadius={55}
                  outerRadius={80}
                >
                  <PolarGrid
                    gridType="circle"
                    radialLines={false}
                    stroke="none"
                    className="first:fill-muted last:fill-background"
                    polarRadius={[80, 55]}
                  />
                  <RadialBar
                    dataKey="value"
                    background
                    cornerRadius={8}
                    fill="var(--chart-2)"
                  />
                  <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
                    <Label
                      content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                          return (
                            <text
                              x={viewBox.cx}
                              y={viewBox.cy}
                              textAnchor="middle"
                              dominantBaseline="middle"
                            >
                              <tspan
                                x={viewBox.cx}
                                y={viewBox.cy}
                                className="fill-foreground text-3xl font-bold"
                                style={{ fontSize: 28, fontWeight: 700 }}
                              >
                                73%
                              </tspan>
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy || 0) + 20}
                                className="fill-muted-foreground"
                                style={{ fontSize: 11 }}
                              >
                                aprovação
                              </tspan>
                            </text>
                          )
                        }
                      }}
                    />
                  </PolarRadiusAxis>
                </RadialBarChart>
              </ChartContainer>
            </div>

            {/* Sector distribution — horizontal bars */}
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
              <div>
                <p className="text-sm font-semibold text-card-foreground">Distribuição setorial</p>
                <p className="text-xs text-muted-foreground">Por volume de crédito</p>
              </div>
              <div className="space-y-2.5">
                {sectorData.map((s) => (
                  <div key={s.sector} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{s.sector}</span>
                      <span className="font-medium tabular-nums text-foreground">{s.value}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${s.value}%`, backgroundColor: s.fill }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Operations table */}
        <div className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="text-sm font-semibold text-card-foreground">Operações recentes</h2>
            <button className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
              Ver todas
            </button>
          </div>

          <div className="divide-y divide-border">
            {RECENT_OPS.map((op) => {
              const cfg = STATUS_CONFIG[op.status as OpStatus]
              return (
                <div
                  key={op.id}
                  className="flex cursor-pointer items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/40"
                >
                  <span className={`size-2 shrink-0 rounded-full ${cfg.dot}`} />
                  <span className="w-16 shrink-0 font-mono text-xs text-muted-foreground">{op.id}</span>
                  <span className="flex-1 truncate text-sm font-medium text-card-foreground">{op.borrower}</span>
                  <span className="hidden w-24 shrink-0 text-right text-sm tabular-nums text-card-foreground sm:block">
                    {op.value}
                  </span>
                  <span className="hidden w-36 shrink-0 truncate text-xs text-muted-foreground lg:block">
                    {op.stage}
                  </span>
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-foreground">
                    {op.agent[0]}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center gap-4">
          {(Object.entries(STATUS_CONFIG) as [OpStatus, { dot: string; label: string }][]).map(
            ([, cfg]) => (
              <div key={cfg.label} className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${cfg.dot}`} />
                <span className="text-xs text-muted-foreground">{cfg.label}</span>
              </div>
            ),
          )}
          <div className="ml-auto flex items-center gap-1.5">
            <Clock className="size-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Dados atualizados a cada 60 s</span>
          </div>
        </div>
      </div>
    </div>
  )
}
