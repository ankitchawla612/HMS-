"use client"

import { useState } from "react"
import { Building2, User, CreditCard, CheckCircle2, ChevronRight, Lock, Sparkles, Server, ShieldCheck, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

const steps = ["Hospital Profile", "Admin Account", "Subscription", "Provisioning"]

const pricingPlans = [
    {
        id: "starter",
        name: "Clinic Starter",
        price: "$499",
        interval: "/mo",
        features: ["Up to 5 Doctors", "Basic EMR & Billing", "Standard Support", "Community Add-ons"],
        recommended: false
    },
    {
        id: "professional",
        name: "Professional",
        price: "$1,299",
        interval: "/mo",
        features: ["Up to 25 Doctors", "Advanced Analytics", "Priority 24/7 Support", "FHIR API Access"],
        recommended: true
    },
    {
        id: "enterprise",
        name: "Enterprise",
        price: "Custom",
        interval: "",
        features: ["Unlimited Staff", "Custom Workflows", "Dedicated Account Manager", "White-labeling"],
        recommended: false
    }
]

export function OrgOnboarding() {
    const [currentStep, setCurrentStep] = useState(0)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        hospitalName: "",
        hospitalType: "",
        adminName: "",
        adminEmail: "",
        password: "",
        planId: "professional"
    })
    const router = useRouter()

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const nextStep = () => {
        if (currentStep === 0 && !formData.hospitalName) {
            toast.error("Please enter a hospital name")
            return
        }
        if (currentStep === 1 && (!formData.adminName || !formData.adminEmail || !formData.password)) {
            toast.error("Please complete the administrator details")
            return
        }

        if (currentStep === 2) {
            // Provisioning Step
            setCurrentStep(3)
            simulateProvisioning()
            return
        }

        setCurrentStep(s => s + 1)
    }

    const simulateProvisioning = async () => {
        setLoading(true)

        try {
            // 1. Call the secure provisioning route
            const res = await fetch('/api/provision-tenant', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            })

            const result = await res.json()

            if (!res.ok) {
                throw new Error(result.error || 'Provisioning failed')
            }

            // 2. Sign in the user immediately
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: formData.adminEmail,
                password: formData.password
            })

            if (signInError) throw signInError

            setLoading(false)
            toast.success("Workspace Provisioned!", { description: `${formData.hospitalName} is now live.` })
        } catch (err: any) {
            setLoading(false)
            console.error('Provisioning error:', err)
            toast.error(err.message || 'An error occurred during provisioning')
            // Drop back to the previous step so they can try again or check details
            setCurrentStep(2)
        }
    }

    const finishOnboarding = () => {
        // After provisioning, go through the admin setup wizard
        router.push('/admin-setup')
    }

    return (
        <div className="w-full max-w-[900px]">
            {/* Header */}
            <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-[#B8A99A]/10 text-[#FF9B85] mb-4">
                    <Building2 size={32} />
                </div>
                <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Welcome to Kognith</h1>
                <p className="text-[#B8A99A] mt-2 max-w-lg mx-auto">Let's set up your hospital's secure workspace. This will only take a few minutes.</p>
            </div>

            <div className="bg-white rounded-[32px] p-10 shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10 relative overflow-hidden">
                {/* Step Indicator */}
                <div className="flex gap-2 mb-10">
                    {steps.map((step, i) => (
                        <div key={i} className="flex-1">
                            <div className={cn(
                                "h-1.5 w-full rounded-full transition-all duration-500 mb-2",
                                i <= currentStep ? "bg-[#FFCDA2]" : "bg-[#B8A99A]/20"
                            )} />
                            <span className={cn(
                                "text-[10px] font-black uppercase tracking-widest",
                                i <= currentStep ? "text-[#2D2D2D]" : "text-[#B8A99A]/50"
                            )}>{step}</span>
                        </div>
                    ))}
                </div>

                {/* Step 1: Hospital Details */}
                {currentStep === 0 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-2">
                            <h2 className="text-xl font-bold text-[#2D2D2D]">Hospital Information</h2>
                            <p className="text-sm text-[#B8A99A]">This will be used for official billing and EMR headers.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6 pt-4">
                            <div className="col-span-2 space-y-2">
                                <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Registered Hospital Name</label>
                                <input
                                    type="text"
                                    value={formData.hospitalName}
                                    onChange={(e) => handleInputChange('hospitalName', e.target.value)}
                                    className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-2xl px-5 text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. Kognith General Hospital"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Facility Type</label>
                                <select
                                    value={formData.hospitalType}
                                    onChange={(e) => handleInputChange('hospitalType', e.target.value)}
                                    className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-2xl px-5 text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none appearance-none transition-all"
                                >
                                    <option value="">Select Type</option>
                                    <option value="clinic">Private Clinic</option>
                                    <option value="general">General Hospital</option>
                                    <option value="specialty">Specialty Center</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Bed Capacity</label>
                                <select className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-2xl px-5 text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none appearance-none transition-all">
                                    <option value="under_50">Under 50</option>
                                    <option value="50_200">50 - 200</option>
                                    <option value="200_plus">200+</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Administrator Profile */}
                {currentStep === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-2">
                            <h2 className="text-xl font-bold text-[#2D2D2D]">Administrator Profile</h2>
                            <p className="text-sm text-[#B8A99A]">Create the first Super Admin account for your workspace.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6 pt-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Full Name</label>
                                <input
                                    type="text"
                                    value={formData.adminName}
                                    onChange={(e) => handleInputChange('adminName', e.target.value)}
                                    className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-2xl px-5 text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. Dr. Sarah Jenkins"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Work Email</label>
                                <input
                                    type="email"
                                    value={formData.adminEmail}
                                    onChange={(e) => handleInputChange('adminEmail', e.target.value)}
                                    className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-2xl px-5 text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none transition-all"
                                    placeholder="sarah@hospital.com"
                                />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <label className="text-xs font-bold text-[#B8A99A] uppercase tracking-wider">Admin Password</label>
                                <div className="relative">
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => handleInputChange('password', e.target.value)}
                                        className="w-full h-14 bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-2xl pl-12 pr-5 text-[#2D2D2D] focus:ring-2 focus:ring-[#FFCDA2] focus:border-transparent outline-none transition-all"
                                        placeholder="Min. 12 characters"
                                    />
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Subscription Plan */}
                {currentStep === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-2 text-center mb-8">
                            <h2 className="text-xl font-bold text-[#2D2D2D]">Select Your Plan</h2>
                            <p className="text-sm text-[#B8A99A]">You can upgrade or downgrade at any time.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {pricingPlans.map(plan => (
                                <div
                                    key={plan.id}
                                    onClick={() => handleInputChange('planId', plan.id)}
                                    className={cn(
                                        "relative rounded-[24px] p-6 border-2 cursor-pointer transition-all duration-300 hover:-translate-y-1",
                                        formData.planId === plan.id
                                            ? "border-[#FFCDA2] bg-[#FFF8F0]"
                                            : "border-[#B8A99A]/10 bg-white hover:border-[#FFCDA2]/50"
                                    )}
                                >
                                    {plan.recommended && (
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2D2D2D] text-white text-[10px] uppercase tracking-widest font-black px-3 py-1 rounded-full">
                                            Recommended
                                        </div>
                                    )}
                                    <div className="mb-6">
                                        <h3 className="text-lg font-bold text-[#2D2D2D]">{plan.name}</h3>
                                        <div className="flex items-baseline gap-1 mt-2">
                                            <span className="text-3xl font-serif font-black text-[#2D2D2D]">{plan.price}</span>
                                            <span className="text-sm font-medium text-[#B8A99A]">{plan.interval}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        {plan.features.map((opt, i) => (
                                            <div key={i} className="flex items-start gap-2">
                                                <CheckCircle2 size={16} className="text-[#7FB685] shrink-0 mt-0.5" />
                                                <span className="text-xs font-bold text-[#B8A99A]">{opt}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className={cn(
                                        "mt-6 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-colors",
                                        formData.planId === plan.id ? "bg-[#FFCDA2] text-white" : "bg-[#FDFCFB] text-[#B8A99A]"
                                    )}>
                                        {formData.planId === plan.id ? "Selected" : "Select Plan"}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 4: Provisioning */}
                {currentStep === 3 && (
                    <div className="py-12 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 text-center">
                        {loading ? (
                            <>
                                <div className="flex justify-center relative">
                                    <div className="absolute inset-0 bg-[#FFCDA2] blur-3xl opacity-20 rounded-full animate-pulse" />
                                    <Server size={64} className="text-[#FFCDA2] animate-bounce relative z-10" strokeWidth={1.5} />
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">Provisioning Workspace...</h2>
                                    <p className="text-sm text-[#B8A99A] max-w-sm mx-auto">Creating isolated tenant environment for {formData.hospitalName}. Setting up databases and security policies.</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex justify-center">
                                    <div className="h-24 w-24 rounded-full bg-[#7FB685]/10 text-[#7FB685] flex items-center justify-center">
                                        <ShieldCheck size={48} />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <h2 className="text-3xl font-serif font-bold text-[#2D2D2D]">Your Hospital is Live!</h2>
                                    <p className="text-sm text-[#B8A99A] max-w-sm mx-auto">
                                        Admin access granted for <strong>{formData.adminEmail}</strong>. You can now start inviting staff and configuring wards.
                                    </p>
                                </div>
                                <div className="pt-4">
                                    <button
                                        onClick={finishOnboarding}
                                        className="h-14 px-10 bg-[#2D2D2D] text-white font-bold rounded-2xl hover:bg-black transition-all flex items-center gap-3 mx-auto shadow-lg shadow-black/10"
                                    >
                                        Set Up Your Hospital <ArrowRight size={20} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Footer Nav */}
                {currentStep < 3 && (
                    <div className="mt-12 flex items-center justify-between pt-8 border-t border-[#B8A99A]/10">
                        <button
                            onClick={() => currentStep > 0 && setCurrentStep(s => s - 1)}
                            className={cn(
                                "text-sm font-bold transition-colors",
                                currentStep > 0 ? "text-[#B8A99A] hover:text-[#2D2D2D]" : "text-transparent cursor-default pointer-events-none"
                            )}
                        >
                            Back
                        </button>

                        <button
                            onClick={nextStep}
                            className="h-12 px-8 bg-[#FFCDA2] text-white text-sm font-bold rounded-full hover:bg-[#FFB070] transition-colors shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2"
                        >
                            {currentStep === 2 ? "Checkout & Provision" : "Continue"} <ChevronRight size={18} />
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
