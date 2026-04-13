"use client"

import * as React from "react"
import {
  BookOpen,
  ChevronRight,
  Clock,
  Download,
  File,
  FileText,
  FolderOpen,
  Grid3x3,
  Image,
  List,
  Plus,
  Search,
  Table,
  Upload,
} from "lucide-react"
import { cn } from "@/lib/utils"

/* ─────────────────────────────────────────────────────────────────
   Data
───────────────────────────────────────────────────────────────── */

type FileType = "pdf" | "xlsx" | "docx" | "png" | "csv" | "kb"

interface FileItem {
  id: string
  name: string
  type: FileType
  size: string
  modified: string
  author: string
  tags?: string[]
  isKB?: boolean
}

const FILES: FileItem[] = [
  {
    id: "f1",
    name: "Política de crédito v4.2.pdf",
    type: "pdf",
    size: "2,4 MB",
    modified: "há 3 dias",
    author: "Pedro Maia",
    tags: ["crédito", "política"],
  },
  {
    id: "f2",
    name: "Análise Construtora Horizonte.pdf",
    type: "pdf",
    size: "1,1 MB",
    modified: "hoje",
    author: "Jordan",
    tags: ["análise", "crédito"],
  },
  {
    id: "f3",
    name: "Portfólio ativo Q1 2026.xlsx",
    type: "xlsx",
    size: "840 KB",
    modified: "há 2 dias",
    author: "Jordan",
    tags: ["portfólio"],
  },
  {
    id: "f4",
    name: "Contrato SPE Rio Claro.docx",
    type: "docx",
    size: "320 KB",
    modified: "há 1 semana",
    author: "Pedro Maia",
    tags: ["contrato", "repasse"],
  },
  {
    id: "f5",
    name: "Tabela de taxas Abril 2026.xlsx",
    type: "xlsx",
    size: "180 KB",
    modified: "há 5 dias",
    author: "Alex",
    tags: ["mercado"],
  },
  {
    id: "f6",
    name: "Screenshot dashboard liquidez.png",
    type: "png",
    size: "412 KB",
    modified: "hoje",
    author: "Sistema",
    tags: [],
  },
  {
    id: "f7",
    name: "Operações bureau export.csv",
    type: "csv",
    size: "2,1 MB",
    modified: "há 3 dias",
    author: "Jordan",
    tags: ["bureau", "dados"],
  },
]

const KB_ENTRIES: FileItem[] = [
  {
    id: "kb1",
    name: "Regras de análise de crédito imobiliário",
    type: "kb",
    size: "12 seções",
    modified: "há 5 dias",
    author: "Admin",
    tags: ["crédito", "regras"],
    isKB: true,
  },
  {
    id: "kb2",
    name: "Fluxo de repasse — passo a passo",
    type: "kb",
    size: "8 seções",
    modified: "há 12 dias",
    author: "Admin",
    tags: ["repasse", "processo"],
    isKB: true,
  },
  {
    id: "kb3",
    name: "Glossário: termos do mercado imobiliário",
    type: "kb",
    size: "94 termos",
    modified: "há 30 dias",
    author: "Alex",
    tags: ["glossário"],
    isKB: true,
  },
  {
    id: "kb4",
    name: "Políticas de compliance atualizadas",
    type: "kb",
    size: "6 seções",
    modified: "há 2 dias",
    author: "Admin",
    tags: ["compliance", "política"],
    isKB: true,
  },
]

const FILE_ICON: Record<FileType, { icon: React.ElementType; color: string }> = {
  pdf: { icon: FileText, color: "text-destructive" },
  xlsx: { icon: Table, color: "text-emerald-400" },
  docx: { icon: File, color: "text-chart-1" },
  png: { icon: Image, color: "text-violet-400" },
  csv: { icon: Table, color: "text-chart-2" },
  kb: { icon: BookOpen, color: "text-amber-400" },
}

/* ─────────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────────── */

type Tab = "files" | "knowledge"
type ViewMode = "list" | "grid"

export default function FilesPage() {
  const [tab, setTab] = React.useState<Tab>("files")
  const [viewMode, setViewMode] = React.useState<ViewMode>("list")
  const items = tab === "files" ? FILES : KB_ENTRIES

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-6">
        <div className="flex items-center gap-2">
          <FolderOpen className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Files & Knowledge</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5">
            <Search className="size-3.5 text-muted-foreground" />
            <input
              placeholder="Buscar…"
              className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none w-28"
            />
          </div>
          <div className="flex rounded-md border border-border overflow-hidden">
            {(["list", "grid"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={cn(
                  "flex size-7 items-center justify-center transition-colors",
                  viewMode === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {v === "list" ? <List className="size-3.5" /> : <Grid3x3 className="size-3.5" />}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
            <Upload className="size-3.5" />
            Fazer upload
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex shrink-0 gap-1 border-b border-border px-6">
        {([
          { key: "files" as const, label: "Arquivos", count: FILES.length },
          { key: "knowledge" as const, label: "Base de conhecimento", count: KB_ENTRIES.length },
        ]).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "flex items-center gap-1.5 border-b-2 px-1 py-2.5 text-xs font-medium transition-colors",
              tab === t.key
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {viewMode === "list" ? (
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] items-center gap-4 border-b border-border bg-muted/30 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <span className="w-8" />
              <span>Nome</span>
              <span className="hidden sm:block w-20 text-right">Tamanho</span>
              <span className="hidden md:block w-24 text-right">Autor</span>
              <span className="hidden lg:block w-28 text-right">Modificado</span>
              <span className="w-8" />
            </div>
            {items.map((file) => {
              const { icon: Icon, color } = FILE_ICON[file.type]
              return (
                <div
                  key={file.id}
                  className="group grid grid-cols-[auto_1fr_auto_auto_auto_auto] items-center gap-4 border-b border-border px-4 py-2.5 transition-colors hover:bg-muted/30 cursor-pointer last:border-0"
                >
                  <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-md bg-muted", color)}>
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                    {file.tags && file.tags.length > 0 && (
                      <div className="flex gap-1 mt-0.5">
                        {file.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="rounded-sm bg-muted px-1 py-0.5 text-[10px] text-muted-foreground">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <span className="hidden sm:block w-20 text-right text-xs text-muted-foreground tabular-nums">{file.size}</span>
                  <span className="hidden md:block w-24 text-right text-xs text-muted-foreground">{file.author}</span>
                  <div className="hidden lg:flex w-28 items-center justify-end gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3" />
                    {file.modified}
                  </div>
                  <div className="flex size-8 items-center justify-center">
                    {file.isKB ? (
                      <ChevronRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    ) : (
                      <Download className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((file) => {
              const { icon: Icon, color } = FILE_ICON[file.type]
              return (
                <div
                  key={file.id}
                  className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3 hover:border-border/80 transition-colors cursor-pointer"
                >
                  <div className={cn("flex size-10 items-center justify-center rounded-lg bg-muted", color)}>
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-card-foreground">{file.name}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{file.size} · {file.modified}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Upload hint */}
        <div className="mt-4 flex items-center justify-center rounded-lg border border-dashed border-border p-6 text-center">
          <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
            <Plus className="size-5 opacity-40" />
            <p className="text-xs">Arraste arquivos aqui ou clique em <strong className="text-foreground">Fazer upload</strong></p>
            <p className="text-[11px]">PDF, XLSX, DOCX, PNG, CSV — máx. 50 MB por arquivo</p>
          </div>
        </div>
      </div>
    </div>
  )
}
