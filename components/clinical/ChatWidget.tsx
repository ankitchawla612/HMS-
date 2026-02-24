"use client"

import { useState, useEffect, useRef } from "react"
import { MessageSquare, X, Send, User, ChevronLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

type Thread = {
    id: string
    title: string | null
    updated_at: string | null
}

type Message = {
    id: string
    thread_id: string | null
    sender_id: string | null
    content: string
    created_at: string | null
}

export function ChatWidget() {
    const { user } = useAuth()
    const [isOpen, setIsOpen] = useState(false)
    const [threads, setThreads] = useState<Thread[]>([])
    const [activeThread, setActiveThread] = useState<Thread | null>(null)
    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState("")
    const [loading, setLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Load threads on open
    useEffect(() => {
        if (!isOpen || !user) return

        const fetchThreads = async () => {
            setLoading(true)
            const { data, error } = await supabase
                .from('message_threads')
                .select('*')
                .order('updated_at', { ascending: false })

            if (error) {
                console.error("Error fetching threads:", error)
            } else {
                setThreads(data || [])
            }
            setLoading(false)
        }

        fetchThreads()
    }, [isOpen, user])

    // Load messages and subscribe to Thread
    useEffect(() => {
        if (!activeThread || !user) return

        const fetchMessages = async () => {
            const { data, error } = await supabase
                .from('messages')
                .select('*')
                .eq('thread_id', activeThread.id)
                .order('created_at', { ascending: true })

            if (error) {
                console.error("Error fetching messages:", error)
            } else {
                setMessages(data || [])
            }
        }

        fetchMessages()

        // Realtime Subscription
        const channel = supabase
            .channel(`thread_${activeThread.id}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'messages',
                filter: `thread_id=eq.${activeThread.id}`
            }, (payload) => {
                const newMsg = payload.new as any
                setMessages(prev => [...prev, newMsg])
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [activeThread, user])

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim() || !activeThread || !user) return

        const tempMessage = newMessage
        setNewMessage("")

        const payload = {
            thread_id: activeThread.id,
            sender_id: user.id,
            content: tempMessage
        }

        // Optimistic UI could be added here, but relying on realtime also works depending on speed.
        // Let's rely on realtime/direct insertion return.

        const { error } = await supabase
            .from('messages')
            // @ts-ignore
            .insert([payload as any])

        if (error) {
            toast.error("Failed to send message")
            setNewMessage(tempMessage) // restore if failed
        }
    }

    const createNewThread = async () => {
        if (!user) return
        const title = prompt("Enter a name for the new clinical thread (e.g., 'Emergency Room Staff'):")
        if (!title) return

        const { data, error } = await supabase
            .from('message_threads')
            .insert({ title } as any)
            .select()
            .single()

        if (error) {
            toast.error("Failed to create thread")
        } else if (data) {
            // Add user as participant automatically
            await supabase.from('thread_participants').insert({ thread_id: (data as any).id, user_id: user.id } as any)
            setThreads([data as any, ...threads])
            setActiveThread(data as any)
        }
    }

    if (!user) return null

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">

            {/* Chat Window */}
            {isOpen && (
                <div className="bg-white w-[350px] sm:w-[400px] h-[500px] rounded-3xl shadow-2xl border border-muted/10 mb-4 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300">

                    {/* Header */}
                    <div className="h-16 bg-[#2D2D2D] flex items-center justify-between px-5 shrink-0">
                        <div className="flex items-center gap-3">
                            {activeThread && (
                                <button onClick={() => setActiveThread(null)} className="text-white/70 hover:text-white transition-colors">
                                    <ChevronLeft size={20} />
                                </button>
                            )}
                            <div>
                                <h3 className="text-white font-serif font-bold text-lg">
                                    {activeThread ? activeThread.title : "Clinical Messages"}
                                </h3>
                                <p className="text-white/50 text-xs font-medium">Secured by Kognith</p>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="h-8 w-8 flex items-center justify-center text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all">
                            <X size={16} />
                        </button>
                    </div>

                    {/* Window Content */}
                    <div className="flex-1 overflow-hidden flex flex-col bg-[#FDFCFB]">

                        {!activeThread ? (
                            // Threads List View
                            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                                <button
                                    onClick={createNewThread}
                                    className="w-full text-left p-4 rounded-xl border border-dashed border-[#B8A99A]/30 text-[#B8A99A] hover:bg-white hover:border-[#FFCDA2] hover:text-[#2D2D2D] transition-all text-sm font-bold flex items-center justify-center gap-2 mb-4"
                                >
                                    + Start New Secure Thread
                                </button>

                                {loading ? (
                                    <div className="text-center text-sm text-[#B8A99A] py-10">Loading threads...</div>
                                ) : threads.length === 0 ? (
                                    <div className="text-center text-sm text-[#B8A99A] py-10">No active conversations.</div>
                                ) : (
                                    threads.map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => setActiveThread(t)}
                                            className="w-full text-left p-4 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-[#FFCDA2] shadow-sm hover:shadow-md transition-all group"
                                        >
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className="font-bold text-[#2D2D2D] truncate pr-4">{t.title}</h4>
                                                <span className="text-[10px] text-[#B8A99A] whitespace-nowrap">
                                                    {t.updated_at ? new Date(t.updated_at).toLocaleDateString() : ''}
                                                </span>
                                            </div>
                                            <p className="text-xs text-[#B8A99A] truncate group-hover:text-[#2D2D2D]/70 transition-colors">Tap to view conversation</p>
                                        </button>
                                    ))
                                )}
                            </div>
                        ) : (
                            // Active Chat View
                            <>
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {messages.length === 0 ? (
                                        <div className="text-center text-sm text-[#B8A99A] py-10">This thread is empty. Say hello!</div>
                                    ) : (
                                        messages.map(m => {
                                            const isMe = m.sender_id === user.id
                                            return (
                                                <div key={m.id} className={cn("flex items-end gap-2", isMe ? "flex-row-reverse" : "")}>
                                                    <div className="h-8 w-8 rounded-full bg-gray-200 shrink-0 flex items-center justify-center overflow-hidden">
                                                        <User size={16} className="text-gray-500" />
                                                    </div>
                                                    <div className={cn(
                                                        "max-w-[75%] rounded-2xl p-3 text-sm shadow-sm",
                                                        isMe ? "bg-[#2D2D2D] text-white rounded-br-sm" : "bg-white border border-[#B8A99A]/10 text-charcoal rounded-bl-sm"
                                                    )}>
                                                        {m.content}
                                                    </div>
                                                </div>
                                            )
                                        })
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Message Input */}
                                <form onSubmit={sendMessage} className="p-4 bg-white border-t border-[#B8A99A]/10 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            placeholder="Type a secure message..."
                                            className="w-full h-12 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-full pl-5 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent transition-all"
                                        />
                                        <button
                                            type="submit"
                                            disabled={!newMessage.trim()}
                                            className="absolute right-2 h-8 w-8 flex items-center justify-center rounded-full bg-[#FFCDA2] text-white disabled:opacity-50 hover:bg-[#FFB070] transition-colors"
                                        >
                                            <Send size={14} className="ml-0.5" />
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* FAB */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="h-16 w-16 bg-[#2D2D2D] text-[#FFCDA2] hover:bg-black hover:text-white hover:scale-105 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 relative group z-50"
            >
                {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
                {!isOpen && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-[#FF9B85] border-2 border-[#FDFCFB] rounded-full" />
                )}

                {/* Tooltip */}
                {!isOpen && (
                    <div className="absolute right-full mr-4 bg-white text-[#2D2D2D] text-xs font-bold px-3 py-2 rounded-lg opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all pointer-events-none shadow-lg whitespace-nowrap">
                        Clinical Messages
                    </div>
                )}
            </button>
        </div>
    )
}
