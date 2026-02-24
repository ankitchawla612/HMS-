"use client"

import React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface ClickableRowProps {
    href?: string          // Next.js Link href
    onClick?: () => void   // Fallback for non-route actions
    children: React.ReactNode
    className?: string
}

export function ClickableRow({ href, onClick, children, className }: ClickableRowProps) {
    if (href) {
        return (
            <Link href={href} className={cn("block cursor-pointer", className)}>
                {children}
            </Link>
        )
    }

    return (
        <div onClick={onClick} className={cn("cursor-pointer", className)}>
            {children}
        </div>
    )
}
