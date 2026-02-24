"use client"

import { useState, useRef } from "react"
import { Check, Camera, Plus, Trash2, Calendar, ChevronRight, ChevronLeft, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

const steps = ["Personal Info", "Contact", "Medical History", "Insurance"]

export function RegistrationForm() {
    const [currentStep, setCurrentStep] = useState(0)
    const [emergencyContacts, setEmergencyContacts] = useState([{ name: "", relationship: "", phone: "" }])
    const fileInputRef = useRef<HTMLInputElement>(null)
    const router = useRouter()

    const nextStep = () => {
        if (currentStep === steps.length - 1) {
            toast.success('Registration complete!', { description: 'Patient record created. UHID will be assigned shortly.' })
            setCurrentStep(0)
            return
        }
        setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1))
    }
    const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0))

    const addEmergencyContact = () => {
        setEmergencyContacts([...emergencyContacts, { name: "", relationship: "", phone: "" }])
    }

    const removeEmergencyContact = (index: number) => {
        setEmergencyContacts(emergencyContacts.filter((_, i) => i !== index))
    }

    return (
        <div className="mx-auto max-w-[800px] rounded-[24px] bg-white p-10 shadow-[0_8px_40px_rgba(0,0,0,0.06)]">
            {/* Step Indicator */}
            <div className="mb-12 flex items-center justify-between">
                {steps.map((step, index) => (
                    <div key={step} className="flex items-center flex-1 last:flex-none">
                        <div className="flex flex-col items-center relative gap-2">
                            <div
                                className={cn(
                                    "flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300",
                                    index < currentStep ? "bg-[#FFCDA2] border-[#FFCDA2] text-white" :
                                        index === currentStep ? "border-[#FFCDA2]" : "border-[#E5E7EB]"
                                )}
                            >
                                {index < currentStep ? (
                                    <Check size={20} />
                                ) : index === currentStep ? (
                                    <div className="h-2.5 w-2.5 rounded-full bg-[#FFCDA2]" />
                                ) : (
                                    <span className="text-sm font-bold text-[#9CA3AF]">{index + 1}</span>
                                )}
                            </div>
                            <span
                                className={cn(
                                    "absolute -bottom-7 whitespace-nowrap text-[12px] font-bold uppercase tracking-wider",
                                    index === currentStep ? "text-[#2D2D2D]" : "text-[#B8A99A]"
                                )}
                            >
                                {step}
                            </span>
                        </div>
                        {index < steps.length - 1 && (
                            <div
                                className={cn(
                                    "h-0.5 flex-1 mx-4 transition-all duration-500",
                                    index < currentStep ? "bg-[#FFCDA2]" : "bg-[#E5E7EB]"
                                )}
                            />
                        )}
                    </div>
                ))}
            </div>

            <div className="mt-8 min-h-[400px]">
                {/* Step 1: Personal Info */}
                {currentStep === 0 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center gap-8 mb-4">
                            <div className="relative group">
                                <div className="h-24 w-24 rounded-full bg-[#FDFCFB] border border-dashed border-[#B8A99A]/40 flex items-center justify-center cursor-pointer hover:bg-[#FFF8F0] transition-colors overflow-hidden">
                                    <Camera className="text-[#B8A99A]" size={32} />
                                </div>
                                <div className="absolute -bottom-1 -right-1 bg-[#FFCDA2] p-1.5 rounded-full text-white shadow-sm cursor-pointer">
                                    <Plus size={14} />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-[#2D2D2D]">Patient Photo</h3>
                                <p className="text-xs text-[#B8A99A]">Clear facial shot for clinical verification.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">First Name</label>
                                <input
                                    type="text"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 placeholder:italic transition-all"
                                    placeholder="e.g. Sarah"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Last Name</label>
                                <input
                                    type="text"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 placeholder:italic transition-all"
                                    placeholder="e.g. Jenkins"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Date of Birth</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 pr-12 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all"
                                        placeholder="DD/MM/YYYY"
                                    />
                                    <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Gender</label>
                                <select className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none appearance-none transition-all">
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Contact Info */}
                {currentStep === 1 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Phone Number</label>
                                <input
                                    type="tel"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all"
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all"
                                    placeholder="sarah.j@example.com"
                                />
                            </div>
                            <div className="col-span-2 space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Residential Address</label>
                                <input
                                    type="text"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all"
                                    placeholder="Street, City, Zip Code"
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-[#B8A99A]/10">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-[#2D2D2D]">Emergency Contact</h3>
                                <button
                                    onClick={addEmergencyContact}
                                    className="text-xs font-bold text-[#FF9B85] flex items-center gap-1 hover:text-[#E57373] transition-colors"
                                >
                                    <Plus size={14} /> Add Another
                                </button>
                            </div>

                            <div className="space-y-4">
                                {emergencyContacts.map((contact, index) => (
                                    <div key={index} className="flex gap-4 items-end">
                                        <div className="flex-1 space-y-2">
                                            <label className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Full Name</label>
                                            <input type="text" className="w-full h-10 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-lg px-3 text-sm outline-none focus:border-[#FFCDA2]" />
                                        </div>
                                        <div className="w-1/3 space-y-2">
                                            <label className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Relationship</label>
                                            <input type="text" className="w-full h-10 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-lg px-3 text-sm outline-none focus:border-[#FFCDA2]" />
                                        </div>
                                        <div className="w-1/4 space-y-2">
                                            <label className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-wider">Phone</label>
                                            <input type="tel" className="w-full h-10 bg-[#FDFCFB] border border-[#B8A99A]/20 rounded-lg px-3 text-sm outline-none focus:border-[#FFCDA2]" />
                                        </div>
                                        {emergencyContacts.length > 1 && (
                                            <button
                                                onClick={() => removeEmergencyContact(index)}
                                                className="h-10 w-10 flex items-center justify-center text-[#B8A99A] hover:text-red-500 transition-colors"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Medical History */}
                {currentStep === 2 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-4">
                            <label className="text-sm font-bold text-[#B8A99A]">Known Allergies</label>
                            <textarea
                                className="w-full h-[100px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl p-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all resize-none"
                                placeholder="e.g. Penicillin, Peanuts..."
                            />
                        </div>
                        <div className="space-y-4">
                            <label className="text-sm font-bold text-[#B8A99A]">Chronic Conditions</label>
                            <textarea
                                className="w-full h-[100px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl p-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all resize-none"
                                placeholder="e.g. Hypertension, Diabetes Type 2..."
                            />
                        </div>
                        <div className="space-y-4">
                            <label className="text-sm font-bold text-[#B8A99A]">Past Surgeries (if any)</label>
                            <textarea
                                className="w-full h-[100px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl p-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all resize-none"
                                placeholder="e.g. Appendix removal, Knee surgery..."
                            />
                        </div>
                    </div>
                )}

                {/* Step 4: Insurance */}
                {currentStep === 3 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-2 space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Insurance Provider</label>
                                <input
                                    type="text"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all"
                                    placeholder="e.g. Blue Cross Blue Shield"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Policy ID</label>
                                <input
                                    type="text"
                                    className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none placeholder:text-[#B8A99A]/50 transition-all"
                                    placeholder="ID Number"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[#B8A99A]">Relationship to Insured</label>
                                <select className="w-full h-[52px] bg-[#FDFCFB] border border-[#B8A99A]/30 rounded-xl px-4 text-[#2D2D2D] focus:ring-1 focus:ring-[#FFCDA2] focus:border-[#FFCDA2] outline-none appearance-none transition-all">
                                    <option value="self">Self</option>
                                    <option value="spouse">Spouse</option>
                                    <option value="child">Child</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[#B8A99A]/10 bg-[#FFF8F0] p-6 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#FFCDA2] shadow-sm mb-4">
                                <Camera size={28} />
                            </div>
                            <h4 className="text-sm font-bold text-[#2D2D2D]">Insurance Card Photo</h4>
                            <p className="text-xs text-[#B8A99A] mt-1">Upload both front and back sides of your card.</p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={() => toast.success('File selected', { description: 'Insurance card image attached.' })}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="mt-4 text-xs font-bold text-[#FF9B85] px-4 py-2 border border-[#FFCDA2] rounded-full hover:bg-white transition-colors"
                            >
                                Select Files
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Controls */}
            <div className="mt-12 flex items-center justify-between pt-8 border-t border-[#B8A99A]/10">
                <button
                    onClick={() => router.back()}
                    className="text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] flex items-center gap-1 transition-colors"
                >
                    Cancel Registration
                </button>

                <div className="flex gap-4">
                    {currentStep > 0 && (
                        <button
                            onClick={prevStep}
                            className="h-[48px] px-8 rounded-full border border-[#2D2D2D] text-[#2D2D2D] text-sm font-bold hover:bg-gray-50 flex items-center gap-2 transition-all"
                        >
                            <ChevronLeft size={18} /> Back
                        </button>
                    )}
                    <button
                        onClick={nextStep}
                        className="h-[48px] px-8 rounded-full bg-[#FFCDA2] text-white text-sm font-bold hover:bg-[#FFB070] shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2 transition-all"
                    >
                        {currentStep === steps.length - 1 ? "Complete Registration" : "Next Step"}
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    )
}
