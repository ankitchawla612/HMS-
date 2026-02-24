"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dna, Save, Loader2 } from "lucide-react"
import { toast } from "sonner"

export default function PatientRegistrationForm() {
    const [loading, setLoading] = useState(false)
    const { register, handleSubmit, reset } = useForm()

    const onSubmit = async (data: any) => {
        setLoading(true)
        try {
            const response = await fetch("http://localhost:8000/hms/patients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            })

            if (response.ok) {
                toast.success("Patient Registered Successfully!")
                reset()
            } else {
                toast.error("Registration Failed")
            }
        } catch (e) {
            console.error(e)
            toast.error("Network Error")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm overflow-hidden">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h2 className="font-serif text-2xl font-bold text-[#2D2D2D]">Patient Intake</h2>
                    <p className="text-sm text-muted">Enroll new patient into clinical systems</p>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-[#FFF8F0] px-3 py-1 text-[10px] font-bold text-[#2D2D2D] uppercase tracking-wider border border-[#FFCDA2]/20 shadow-sm">
                    <Dna className="h-3.5 w-3.5 text-[#FFCDA2]" />
                    ABDM Registry
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label htmlFor="reg-fullname" className="text-[10px] font-bold text-muted uppercase tracking-[2px]">Full Name</label>
                        <input
                            id="reg-fullname"
                            {...register("full_name", { required: true })}
                            className="w-full rounded-xl border border-border bg-[#FDFCFB] px-4 py-3 text-sm text-[#2D2D2D] placeholder:text-muted/50 focus:border-[#FFCDA2] focus:ring-2 focus:ring-[#FFCDA2]/20 focus:outline-none transition-all duration-200"
                            placeholder="e.g. Rahul Sharma"
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="reg-dob" className="text-[10px] font-bold text-muted uppercase tracking-[2px]">Date of Birth</label>
                        <input
                            id="reg-dob"
                            type="date"
                            {...register("dob", { required: true })}
                            className="w-full rounded-xl border border-border bg-[#FDFCFB] px-4 py-3 text-sm text-[#2D2D2D] focus:border-[#FFCDA2] focus:ring-2 focus:ring-[#FFCDA2]/20 focus:outline-none transition-all duration-200"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label htmlFor="reg-gender" className="text-[10px] font-bold text-muted uppercase tracking-[2px]">Gender</label>
                        <select
                            id="reg-gender"
                            {...register("gender")}
                            className="w-full rounded-xl border border-border bg-[#FDFCFB] px-4 py-3 text-sm text-[#2D2D2D] focus:border-[#FFCDA2] focus:ring-2 focus:ring-[#FFCDA2]/20 focus:outline-none transition-all duration-200"
                        >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="reg-phone" className="text-[10px] font-bold text-muted uppercase tracking-[2px]">Phone Number</label>
                        <input
                            id="reg-phone"
                            {...register("phone", { required: true })}
                            className="w-full rounded-xl border border-border bg-[#FDFCFB] px-4 py-3 text-sm text-[#2D2D2D] placeholder:text-[#B8A99A]/50 focus:border-[#FFCDA2] focus:ring-2 focus:ring-[#FFCDA2]/20 focus:outline-none transition-all duration-200"
                            placeholder="+91 98765 43210"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="reg-abha" className="text-[10px] font-bold text-muted uppercase tracking-[2px]">ABHA Address (Optional)</label>
                    <input
                        id="reg-abha"
                        {...register("abha_address")}
                        className="w-full rounded-xl border border-border bg-[#FDFCFB] px-4 py-3 text-sm text-[#2D2D2D] placeholder:text-[#B8A99A]/50 focus:border-[#FFCDA2] focus:ring-2 focus:ring-[#FFCDA2]/20 focus:outline-none transition-all duration-200"
                        placeholder="rahul@abdm"
                    />
                </div>

                <div className="pt-2">
                    <button
                        disabled={loading}
                        type="submit"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D2D2D] px-6 py-4 font-sans font-bold text-[#FDFCFB] shadow-md transition-all hover:bg-black hover:shadow-lg disabled:opacity-50 disabled:shadow-none"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin text-[#FFCDA2]" /> : <Save className="h-4 w-4 text-[#FFCDA2]" />}
                        Confirm Clinical Registration
                    </button>
                    <p className="mt-4 text-[10px] text-center text-muted uppercase tracking-[1px]">Data encrypted via high-level clinical protocols</p>
                </div>
            </form>
        </div>
    )
}
