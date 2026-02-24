"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { useIsMobile } from "@/hooks/useMediaQuery"

interface SidebarContextType {
    isCollapsed: boolean
    toggleCollapse: () => void
    isMobileOpen: boolean
    toggleMobileSidebar: () => void
    closeMobileSidebar: () => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const isMobile = useIsMobile()

    // Auto-close mobile sidebar when switching to desktop
    useEffect(() => {
        if (!isMobile) {
            setIsMobileOpen(false)
        }
    }, [isMobile])

    const toggleCollapse = () => setIsCollapsed(prev => !prev)
    const toggleMobileSidebar = () => setIsMobileOpen(prev => !prev)
    const closeMobileSidebar = () => setIsMobileOpen(false)

    return (
        <SidebarContext.Provider
            value={{
                isCollapsed,
                toggleCollapse,
                isMobileOpen,
                toggleMobileSidebar,
                closeMobileSidebar
            }}
        >
            {children}
        </SidebarContext.Provider>
    )
}

export function useSidebar() {
    const context = useContext(SidebarContext)
    if (context === undefined) {
        throw new Error("useSidebar must be used within a SidebarProvider")
    }
    return context
}
