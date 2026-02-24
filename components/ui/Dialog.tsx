"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
    size?: "sm" | "md" | "lg" | "xl" | "full";
}

export function Dialog({
    isOpen,
    onClose,
    title,
    description,
    children,
    className,
    size = "md",
}: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen) {
            if (!dialog.open) {
                dialog.showModal();
                // Prevent body scroll
                document.body.style.overflow = "hidden";
            }
        } else {
            if (dialog.open) {
                dialog.close();
                // Restore body scroll
                document.body.style.overflow = "";
            }
        }
    }, [isOpen]);

    // Handle escape key
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const handleCancel = (e: Event) => {
            e.preventDefault();
            onClose();
        };

        dialog.addEventListener("cancel", handleCancel);
        return () => dialog.removeEventListener("cancel", handleCancel);
    }, [onClose]);

    // Handle click outside
    const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
        const dialog = dialogRef.current;
        if (e.target === dialog) {
            onClose();
        }
    };

    const sizeClasses = {
        sm: "max-w-sm",
        md: "max-w-2xl",
        lg: "max-w-4xl",
        xl: "max-w-6xl",
        full: "max-w-[95vw] h-[95vh]",
    };

    if (!isOpen) return null;

    return (
        <dialog
            ref={dialogRef}
            onClick={handleClick}
            className={cn(
                "backdrop:bg-black/40 backdrop:backdrop-blur-[2px] bg-transparent p-0 m-auto open:animate-in open:fade-in open:zoom-in-95 closed:animate-out closed:fade-out closed:zoom-out-95 duration-200",
                "focus:outline-none focus:ring-0", // reset native focus styles
                className
            )}
        >
            <div
                className={cn(
                    "bg-[#FDFCFB] rounded-[32px] shadow-2xl border border-[#E2D9D0] overflow-hidden flex flex-col max-h-[90vh] w-full",
                    sizeClasses[size]
                )}
            >
                {/* Header */}
                {(title || description) && (
                    <div className="flex items-start justify-between p-6 pb-4 border-b border-[#E2D9D0]/50 bg-white/50 backdrop-blur-md sticky top-0 z-10">
                        <div>
                            {title && <h2 className="text-xl font-serif font-bold text-[#2D2D2D]">{title}</h2>}
                            {description && <p className="text-sm text-[#5C5C5C] mt-1">{description}</p>}
                        </div>
                        <button
                            onClick={onClose}
                            className="h-8 w-8 rounded-full bg-[#F5F2F0] hover:bg-[#E2D9D0] text-[#5C5C5C] flex items-center justify-center transition-colors"
                            aria-label="Close dialog"
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-[#E2D9D0] scrollbar-track-transparent">
                    {children}
                </div>
            </div>
        </dialog>
    );
}
