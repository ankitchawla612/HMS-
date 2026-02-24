"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
    X,
    Plus,
    Trash2,
    Calculator,
    ChevronRight,
    ChevronLeft,
    Check
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useScopedData } from "@/hooks/useScopedData"
import { supabase } from "@/lib/supabase"

const invoiceSchema = z.object({
    patientId: z.string().min(1, "Patient is required"),
    dueDate: z.string().min(1, "Due date is required"),
    department: z.string().min(1, "Department is required"),
    items: z.array(z.object({
        serviceName: z.string().min(1, "Service name is required"),
        category: z.string().min(1, "Category is required"),
        quantity: z.number().min(1),
        unitPrice: z.number().min(0),
    })).min(1, "At least one item is required"),
    discountAmount: z.number().min(0),
    taxAmount: z.number().min(0),
})

type InvoiceFormValues = z.infer<typeof invoiceSchema>

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export function InvoiceWizard({ isOpen, onClose, onSuccess }: Props) {
    const [step, setStep] = useState(1)
    const { patients, departments } = useScopedData()
    const [isSubmitting, setIsSubmitting] = useState(false)

    const form = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema),
        defaultValues: {
            patientId: "",
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            department: "General",
            items: [{ serviceName: "", category: "Consultation", quantity: 1, unitPrice: 0 }],
            discountAmount: 0,
            taxAmount: 0,
        }
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "items"
    })

    const watchItems = form.watch("items") || []
    const subtotal = watchItems.reduce((acc: any, item: any) => acc + ((item.quantity || 0) * (item.unitPrice || 0)), 0)
    const tax = form.watch("taxAmount") || 0
    const discount = form.watch("discountAmount") || 0
    const total = subtotal + tax - discount

    const onSubmit = async (values: InvoiceFormValues) => {
        setIsSubmitting(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("Not authenticated")

            const { data: profile } = await supabase
                .from('profiles')
                .select('hospital_id')
                .eq('id', user.id)
                .single()

            if (!(profile as any)?.hospital_id) throw new Error("No hospital associated")
            const hospitalId = (profile as any).hospital_id as string

            // 1. Create Invoice
            const { data: invoice, error: invError } = await supabase
                .from('invoices')
                .insert({
                    hospital_id: hospitalId,
                    patient_id: values.patientId,
                    date: new Date().toISOString(),
                    due_date: values.dueDate,
                    amount: subtotal,
                    tax_amount: values.taxAmount,
                    discount_amount: values.discountAmount,
                    total_amount: total,
                    status: 'Pending',
                    department: values.department,
                } as any)
                .select()
                .single()

            if (invError) throw invError

            // 2. Create Items
            const itemsToInsert = values.items.map(item => ({
                hospital_id: hospitalId,
                invoice_id: (invoice as any).id,
                service_name: item.serviceName,
                category: item.category,
                quantity: item.quantity,
                unit_price: item.unitPrice,
                amount: item.quantity * item.unitPrice
            }))

            const { error: itemsError } = await supabase
                .from('invoice_items')
                .insert(itemsToInsert as any)

            if (itemsError) throw itemsError

            toast.success("Invoice generated successfully")
            onSuccess()
            onClose()
        } catch (error: any) {
            console.error("Invoice generation failed:", error)
            toast.error("Failed to generate invoice", { description: error.message })
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-sm" onClick={onClose} />

            <div className="relative bg-[#FDFCFB] w-full max-w-4xl rounded-[40px] shadow-2xl border border-[#B8A99A]/20 overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-10 py-8 border-b border-[#B8A99A]/10 flex items-center justify-between bg-white">
                    <div>
                        <h2 className="text-2xl font-serif font-black text-[#2D2D2D]">Generate Invoice</h2>
                        <p className="text-xs font-medium text-[#B8A99A]">Step {step} of 3 • {step === 1 ? 'Patient Details' : step === 2 ? 'Line Items' : 'Review & Confirm'}</p>
                    </div>
                    <button onClick={onClose} className="h-10 w-10 rounded-full border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A] hover:bg-gray-50 transition-all">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-10 scrollbar-hide">
                    <form id="invoice-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                        {step === 1 && (
                            <div className="grid grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Select Patient</label>
                                    <select
                                        {...form.register("patientId")}
                                        className="w-full h-14 px-6 rounded-2xl bg-white border border-[#B8A99A]/15 text-sm font-medium focus:border-[#FFCDA2] outline-none transition-all"
                                    >
                                        <option value="">Select a patient...</option>
                                        {patients?.map((p: any) => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                    {form.formState.errors.patientId && (
                                        <p className="text-xs text-red-500 font-medium">{form.formState.errors.patientId.message}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Department</label>
                                    <select
                                        {...form.register("department")}
                                        className="w-full h-14 px-6 rounded-2xl bg-white border border-[#B8A99A]/15 text-sm font-medium focus:border-[#FFCDA2] outline-none transition-all"
                                    >
                                        <option value="General">General</option>
                                        {departments?.map((d: any) => (
                                            <option key={d.id} value={d.title}>{d.title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Due Date</label>
                                    <input
                                        type="date"
                                        {...form.register("dueDate")}
                                        className="w-full h-14 px-6 rounded-2xl bg-white border border-[#B8A99A]/15 text-sm font-medium focus:border-[#FFCDA2] outline-none transition-all"
                                    />
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-black text-[#2D2D2D] uppercase tracking-wider">Line Items</h3>
                                    <button
                                        type="button"
                                        onClick={() => append({ serviceName: "", category: "Medication", quantity: 1, unitPrice: 0 })}
                                        className="flex items-center gap-2 text-xs font-black text-[#FFCDA2] hover:text-[#FFB070] transition-colors"
                                    >
                                        <Plus size={16} /> Add Item
                                    </button>
                                </div>

                                {fields.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-12 gap-4 p-6 rounded-3xl bg-white border border-[#B8A99A]/10 relative group">
                                        <div className="col-span-4 space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Service/Product</label>
                                            <input
                                                {...form.register(`items.${index}.serviceName`)}
                                                placeholder="e.g. Blood Test"
                                                className="w-full h-10 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs font-medium focus:border-[#FFCDA2] outline-none"
                                            />
                                        </div>
                                        <div className="col-span-3 space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Category</label>
                                            <select
                                                {...form.register(`items.${index}.category`)}
                                                className="w-full h-10 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs font-medium focus:border-[#FFCDA2] outline-none"
                                            >
                                                <option value="Consultation">Consultation</option>
                                                <option value="Lab">Lab</option>
                                                <option value="Medication">Medication</option>
                                                <option value="Imaging">Imaging</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div className="col-span-2 space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Qty</label>
                                            <input
                                                type="number"
                                                {...form.register(`items.${index}.quantity`, { valueAsNumber: true })}
                                                className="w-full h-10 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs font-medium focus:border-[#FFCDA2] outline-none"
                                            />
                                        </div>
                                        <div className="col-span-2 space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Price ($)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                {...form.register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                                                className="w-full h-10 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs font-medium focus:border-[#FFCDA2] outline-none"
                                            />
                                        </div>
                                        <div className="col-span-1 flex items-end justify-center pb-1">
                                            <button
                                                type="button"
                                                onClick={() => remove(index)}
                                                className="h-10 w-10 flex items-center justify-center text-[#B8A99A] hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {step === 3 && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="bg-white rounded-[32px] border border-[#B8A99A]/15 p-10 space-y-6">
                                    <div className="flex justify-between pb-6 border-b border-[#B8A99A]/10">
                                        <h3 className="font-serif text-xl font-black text-[#2D2D2D]">Invoice Summary</h3>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Due Date</p>
                                            <p className="text-sm font-bold text-[#2D2D2D]">{form.watch("dueDate")}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {watchItems.map((item, idx) => (
                                            <div key={idx} className="flex justify-between text-sm py-2">
                                                <div className="flex items-center gap-3">
                                                    <span className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center text-[10px] font-bold text-[#B8A99A]">{item.quantity}</span>
                                                    <span className="font-medium text-[#2D2D2D]">{item.serviceName}</span>
                                                </div>
                                                <span className="font-mono text-[#2D2D2D]">${(item.quantity * item.unitPrice).toFixed(2)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-6 border-t border-[#B8A99A]/10 space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-[#B8A99A] font-medium">Subtotal</span>
                                            <span className="font-mono text-[#2D2D2D] font-bold">${subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm items-center">
                                            <span className="text-[#B8A99A] font-medium">Tax</span>
                                            <input
                                                type="number"
                                                {...form.register("taxAmount", { valueAsNumber: true })}
                                                className="w-24 h-10 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs text-right font-mono focus:border-[#FFCDA2] outline-none"
                                            />
                                        </div>
                                        <div className="flex justify-between text-sm items-center">
                                            <span className="text-[#B8A99A] font-medium">Discount</span>
                                            <input
                                                type="number"
                                                {...form.register("discountAmount", { valueAsNumber: true })}
                                                className="w-24 h-10 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs text-right font-mono focus:border-[#FFCDA2] outline-none"
                                            />
                                        </div>
                                        <div className="flex justify-between pt-4 border-t border-[#B8A99A]/10">
                                            <span className="text-lg font-black text-[#2D2D2D]">Total</span>
                                            <span className="text-2xl font-serif font-black text-[#FFCDA2]">${total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </form>
                </div>

                {/* Footer */}
                <div className="px-10 py-8 border-t border-[#B8A99A]/10 bg-white flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => setStep(s => Math.max(1, s - 1))}
                        disabled={step === 1}
                        className={cn(
                            "h-14 px-8 rounded-2xl border border-[#B8A99A]/15 text-[11px] font-black uppercase tracking-widest text-[#2D2D2D] hover:bg-gray-50 transition-all flex items-center gap-3",
                            step === 1 && "opacity-0 pointer-events-none"
                        )}
                    >
                        <ChevronLeft size={18} /> Previous
                    </button>

                    {step < 3 ? (
                        <button
                            type="button"
                            onClick={async () => {
                                const ok = await form.trigger(step === 1 ? ["patientId", "dueDate", "department"] : ["items"])
                                if (ok) setStep(s => s + 1)
                            }}
                            className="h-14 px-10 rounded-2xl bg-[#2D2D2D] text-white text-[11px] font-black uppercase tracking-widest hover:bg-[#1a1a1a] transition-all flex items-center gap-3 shadow-xl shadow-[#2D2D2D]/20"
                        >
                            Next <ChevronRight size={18} />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            form="invoice-form"
                            disabled={isSubmitting}
                            className="h-14 px-12 rounded-2xl bg-[#FFCDA2] text-white text-[11px] font-black uppercase tracking-widest hover:bg-[#FFB070] transition-all flex items-center gap-3 shadow-xl shadow-[#FFCDA2]/20 disabled:opacity-50"
                        >
                            {isSubmitting ? "Generating..." : "Generate Invoice"} <Check size={18} />
                        </button>
                    )}
                </div>

            </div>
        </div>
    )
}
