
import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    className
}: EmptyStateProps) {
    return (
        <div className={cn(
            "flex flex-col items-center justify-center p-8 text-center rounded-2xl border-2 border-dashed border-muted-light/10 bg-gray-50/50 min-h-[200px]",
            className
        )}>
            {Icon && (
                <div className="mb-4 h-12 w-12 rounded-full bg-white shadow-sm flex items-center justify-center text-muted">
                    <Icon size={24} className="opacity-50" />
                </div>
            )}
            <h3 className="text-sm font-bold text-[#2D2D2D] uppercase tracking-wider mb-1">
                {title}
            </h3>
            <p className="text-xs text-muted max-w-xs mb-6 leading-relaxed">
                {description}
            </p>
            {actionLabel && onAction && (
                <button
                    onClick={onAction}
                    className="px-4 py-2 rounded-xl bg-white border border-muted-light/20 text-xs font-bold text-muted hover:text-[#2D2D2D] hover:border-muted-light/40 hover:shadow-sm transition-all shadow-sm"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
}
