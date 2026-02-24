import { cn } from "@/lib/utils"

interface SkeletonProps {
    className?: string
    variant?: "text" | "circular" | "rectangular"
}

export function Skeleton({ className, variant = "rectangular" }: SkeletonProps) {
    return (
        <div
            className={cn(
                "animate-pulse bg-[#B8A99A]/10",
                variant === "circular" && "rounded-full",
                variant === "text" && "rounded h-4 w-full",
                variant === "rectangular" && "rounded-xl",
                className
            )}
        />
    )
}

export function SkeletonCard({ className }: { className?: string }) {
    return (
        <div className={cn("rounded-[32px] border border-[#B8A99A]/10 p-6 space-y-4", className)}>
            <div className="flex items-center justify-between">
                <Skeleton className="h-12 w-12 rounded-2xl" />
                <Skeleton className="h-5 w-16 rounded-full" variant="text" />
            </div>
            <Skeleton className="h-3 w-24" variant="text" />
            <Skeleton className="h-8 w-20" variant="text" />
            <Skeleton className="h-3 w-32" variant="text" />
        </div>
    )
}
