"use client"

import { useState } from "react"
import {
    X,
    UserPlus,
    Save,
    User,
    Phone,
    Mail,
    MapPin,
    Calendar,
    Activity,
    Shield
} from "lucide-react"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { registerPatient } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { logError } from "@/lib/logger"
import { logAuditEvent } from "@/lib/audit"

interface PatientRegistrationModalProps {
    isOpen: boolean
    onClose: () => void
}

export function PatientRegistrationModal({ isOpen, onClose }: PatientRegistrationModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        age: "",
        gender: "Male",
        phone: "",
        email: "",
        address: "",
        emergencyContact: "",
        emergencyPhone: "",
        insuranceProvider: "",
        policyNumber: "",
        bloodType: "O+",
        allergies: "",
        dob: ""
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.name || !formData.age || !formData.phone) {
            toast.error("Please fill in all required fields (Name, Age, Phone)")
            return
        }

        setIsSubmitting(true)
        try {
            const patient: any = await registerPatient({
                full_name: formData.name,
                age: parseInt(formData.age),
                gender: formData.gender,
                dob: formData.dob || null, // Add DOB if collected
                phone: formData.phone,
                email: formData.email,
                address: formData.address,
                blood_group: formData.bloodType,
                allergies: formData.allergies ? formData.allergies.split(',').map(s => s.trim()) : [],
                insurance: formData.insuranceProvider,
                member_id: formData.policyNumber,
                emergency_contact: formData.emergencyContact,
                emergency_phone: formData.emergencyPhone,

                status: 'Active',
                type: 'Outpatient', // Default
                admission_date: new Date().toISOString()
            })

            logAuditEvent({
                action: 'REGISTER_PATIENT',
                resource_type: 'patient',
                resource_id: patient?.id,
                metadata: { patient_name: formData.name }
            })

            toast.success("Patient registered successfully")
            onClose()
            // Reset form
            setFormData({
                name: "",
                age: "",
                gender: "Male",
                phone: "",
                email: "",
                address: "",
                emergencyContact: "",
                emergencyPhone: "",
                insuranceProvider: "",
                policyNumber: "",
                bloodType: "O+",
                allergies: "",
                dob: ""
            })
        } catch (error) {
            logError("Failed to register patient", error)
            toast.error("Failed to register patient")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div className="relative w-full max-w-[800px] h-[85vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">

                {/* Header */}
                <div className="px-10 py-8 border-b border-[#B8A99A]/10 flex justify-between items-center bg-[#FDFCFB]">
                    <div>
                        <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">New Patient Registration</h2>
                        <p className="text-xs font-medium text-[#B8A99A]">Enter patient details to create a new record.</p>
                    </div>
                    <div className="h-10 px-4 rounded-xl bg-[#2D2D2D] text-white flex items-center gap-2 text-xs font-bold shadow-lg shadow-[#2D2D2D]/10">
                        <UserPlus size={16} />
                        <span>Registration</span>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-[#FDFCFB]/50">
                    <form id="registration-form" onSubmit={handleSubmit} className="space-y-8">

                        {/* Section 1: Personal Info */}
                        <div className="space-y-6">
                            <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest flex items-center gap-2">
                                <User size={14} /> Personal Information
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2 col-span-2 md:col-span-1">
                                    <label htmlFor="modal-reg-name" className="text-xs font-bold text-[#2D2D2D]">Full Name <span className="text-red-500">*</span></label>
                                    <input
                                        id="modal-reg-name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="modal-reg-age" className="text-xs font-bold text-[#2D2D2D]">Age <span className="text-red-500">*</span></label>
                                    <input
                                        id="modal-reg-age"
                                        name="age"
                                        type="number"
                                        value={formData.age}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="30"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="modal-reg-gender" className="text-xs font-bold text-[#2D2D2D]">Gender</label>
                                    <select
                                        id="modal-reg-gender"
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                    >
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="modal-reg-dob" className="text-xs font-bold text-[#2D2D2D]">Date of Birth</label>
                                    <input
                                        id="modal-reg-dob"
                                        name="dob"
                                        type="date"
                                        value={formData.dob}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Contact Info */}
                        <div className="space-y-6 pt-6 border-t border-[#B8A99A]/10">
                            <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest flex items-center gap-2">
                                <Phone size={14} /> Contact Details
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Phone Number <span className="text-red-500">*</span></label>
                                    <input
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="(555) 123-4567"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Email Address</label>
                                    <input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="john@example.com"
                                    />
                                </div>
                                <div className="space-y-2 col-span-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Home Address</label>
                                    <input
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="123 Main St, City, State, ZIP"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Medical & Insurance */}
                        <div className="space-y-6 pt-6 border-t border-[#B8A99A]/10">
                            <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest flex items-center gap-2">
                                <Shield size={14} /> Medical & Insurance
                            </h3>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Blood Type</label>
                                    <select
                                        name="bloodType"
                                        value={formData.bloodType}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                    >
                                        <option>A+</option>
                                        <option>A-</option>
                                        <option>B+</option>
                                        <option>B-</option>
                                        <option>AB+</option>
                                        <option>AB-</option>
                                        <option>O+</option>
                                        <option>O-</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Allergies</label>
                                    <input
                                        name="allergies"
                                        value={formData.allergies}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="e.g. Penicillin, Peanuts"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Insurance Provider</label>
                                    <input
                                        name="insuranceProvider"
                                        value={formData.insuranceProvider}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="e.g. BlueCross"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-[#2D2D2D]">Policy Number</label>
                                    <input
                                        name="policyNumber"
                                        value={formData.policyNumber}
                                        onChange={handleChange}
                                        className="w-full h-12 px-4 rounded-xl bg-white border border-[#B8A99A]/20 text-sm font-bold text-[#2D2D2D] outline-none focus:border-[#2D2D2D]"
                                        placeholder="XYZ-123456789"
                                    />
                                </div>
                            </div>
                        </div>

                    </form>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-[#B8A99A]/10 bg-white flex items-center justify-end gap-4">
                    <button type="button" onClick={onClose} className="px-6 py-2 text-xs font-bold text-[#B8A99A] hover:text-[#2D2D2D]">Cancel</button>
                    <button
                        type="submit"
                        form="registration-form"
                        disabled={isSubmitting}
                        className="h-12 px-8 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-xl shadow-[#2D2D2D]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:transform-none flex items-center gap-2"
                    >
                        {isSubmitting ? "Registering..." : "Complete Registration"}
                        <Save size={16} />
                    </button>
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 h-10 w-10 rounded-full bg-white shadow-md flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all z-50 hover:rotate-90"
                >
                    <X size={20} />
                </button>
            </div>
        </div>
    )
}
