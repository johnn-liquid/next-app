"use client"

import * as React from "react"

interface SidebarContextValue {
  isCollapsed: boolean
  toggle: () => void
  setCollapsed: (v: boolean) => void
}

const SidebarContext = React.createContext<SidebarContextValue | null>(null)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  // Hydrate from localStorage after mount to avoid SSR mismatch
  React.useEffect(() => {
    const stored = localStorage.getItem("liquid-sidebar-collapsed")
    if (stored !== null) setIsCollapsed(stored === "true")
  }, [])

  const toggle = React.useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev
      localStorage.setItem("liquid-sidebar-collapsed", String(next))
      return next
    })
  }, [])

  const setCollapsed = React.useCallback((v: boolean) => {
    setIsCollapsed(v)
    localStorage.setItem("liquid-sidebar-collapsed", String(v))
  }, [])

  return (
    <SidebarContext.Provider value={{ isCollapsed, toggle, setCollapsed }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const ctx = React.useContext(SidebarContext)
  if (!ctx) throw new Error("useSidebar must be used within SidebarProvider")
  return ctx
}
