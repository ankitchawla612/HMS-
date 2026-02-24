"use client"

import { X, Check, FlaskConical, UserPlus, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

interface Notification {
    id: string
    title: string
    message: string
    time: string
    type: 'info' | 'success' | 'warning' | 'error'
    read: boolean
}

interface NotificationPopoverProps {
    isOpen: boolean
    onClose: () => void
    notifications: Notification[]
    onMarkAsRead: (id: string) => void
    onMarkAllAsRead: () => void
}

export function NotificationPopover({
    isOpen,
    onClose,
    notifications,
    onMarkAsRead,
    onMarkAllAsRead
}: NotificationPopoverProps) {
    if (!isOpen) return null

    return (
        <div className="absolute top-16 right-8 w-96 bg-white rounded-2xl shadow-xl border border-[#B8A99A]/15 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="p-4 border-b border-[#B8A99A]/10 flex items-center justify-between bg-gray-50/50">
                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-[#2D2D2D]">Notifications</h3>
                    <span className="bg-[#FF9B85] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                        {notifications.filter(n => !n.read).length}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onMarkAllAsRead}
                        className="text-[10px] font-bold text-[#B8A99A] hover:text-[#FF9B85] uppercase tracking-wider transition-colors"
                    >
                        Mark all read
                    </button>
                    <button onClick={onClose} className="text-[#B8A99A] hover:text-[#2D2D2D] transition-colors">
                        <X size={16} />
                    </button>
                </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                        <p className="text-xs font-medium text-[#B8A99A]">No new notifications.</p>
                    </div>
                ) : (
                    notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={cn(
                                "p-4 border-b border-[#B8A99A]/5 hover:bg-[#FFF8F0] transition-colors group relative",
                                !notification.read ? "bg-white" : "bg-gray-50/30"
                            )}
                        >
                            {!notification.read && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FF9B85]" />
                            )}

                            <div className="flex gap-3">
                                <div className={cn(
                                    "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                                    notification.type === 'info' && "bg-blue-50 text-blue-500",
                                    notification.type === 'success' && "bg-green-50 text-green-500",
                                    notification.type === 'warning' && "bg-orange-50 text-orange-500",
                                    notification.type === 'error' && "bg-red-50 text-red-500",
                                )}>
                                    {notification.type === 'info' && <FlaskConical size={14} />}
                                    {notification.type === 'success' && <Check size={14} />}
                                    {notification.type === 'warning' && <UserPlus size={14} />}
                                    {notification.type === 'error' && <AlertTriangle size={14} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-start justify-between mb-1">
                                        <h4 className={cn("text-xs font-bold", !notification.read ? "text-[#2D2D2D]" : "text-[#B8A99A]")}>
                                            {notification.title}
                                        </h4>
                                        <span className="text-[9px] font-medium text-[#B8A99A]">{notification.time}</span>
                                    </div>
                                    <p className="text-[11px] font-medium text-[#B8A99A] leading-relaxed mb-2">
                                        {notification.message}
                                    </p>
                                    {!notification.read && (
                                        <button
                                            onClick={() => onMarkAsRead(notification.id)}
                                            className="text-[9px] font-bold text-[#FF9B85] hover:underline"
                                        >
                                            Mark as read
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-2 border-t border-[#B8A99A]/10 bg-gray-50/50 text-center">
                <button className="text-[10px] font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors">
                    View All Activity
                </button>
            </div>
        </div>
    )
}
