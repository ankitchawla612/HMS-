"use client"

import { TriageFeed } from "@/components/dashboard/TriageFeed"
import { StatsGrid } from "@/components/dashboard/StatsGrid"
import { AppointmentTimeline } from "@/components/dashboard/AppointmentTimeline"
import { BedOccupancyChart } from "@/components/dashboard/BedOccupancyChart"
import { useAuth } from "@/context/AuthContext"
import { Role } from "@/lib/rbac"
import { Activity, Calendar, FileText, Pill } from "lucide-react"

import dynamic from "next/dynamic"

const AdminDashboard = dynamic(() => import("@/components/dashboards/AdminDashboard").then(mod => mod.AdminDashboard), { ssr: false })
const DoctorDashboard = dynamic(() => import("@/components/dashboards/DoctorDashboard").then(mod => mod.DoctorDashboard), { ssr: false })
const NurseDashboard = dynamic(() => import("@/components/dashboards/NurseDashboard").then(mod => mod.NurseDashboard), { ssr: false })
const ReceptionistDashboard = dynamic(() => import("@/components/dashboards/ReceptionistDashboard").then(mod => mod.ReceptionistDashboard), { ssr: false })
const BillingDashboard = dynamic(() => import("@/components/dashboards/BillingDashboard").then(mod => mod.BillingDashboard), { ssr: false })
const LabDashboard = dynamic(() => import("@/components/dashboards/LabDashboard").then(mod => mod.LabDashboard), { ssr: false })
const PharmacistDashboard = dynamic(() => import("@/components/dashboards/PharmacistDashboard").then(mod => mod.PharmacistDashboard), { ssr: false })
const RadiologistDashboard = dynamic(() => import("@/components/dashboards/RadiologistDashboard").then(mod => mod.RadiologistDashboard), { ssr: false })
const SupportDashboard = dynamic(() => import("@/components/dashboards/SupportDashboard").then(mod => mod.SupportDashboard), { ssr: false })
const PatientDashboard = dynamic(() => import("@/components/dashboards/PatientDashboard").then(mod => mod.PatientDashboard), { ssr: false })

export default function DashboardOverview() {
    const { role, user } = useAuth()

    return (
        <div className="max-w-[1400px] mx-auto">
            {role === Role.DOCTOR && <DoctorDashboard />}
            {role === Role.NURSE && <NurseDashboard />}
            {role === Role.RECEPTIONIST && <ReceptionistDashboard />}
            {role === Role.BILLING && <BillingDashboard />}
            {role === Role.LAB_TECH && <LabDashboard />}
            {role === Role.PHARMACIST && <PharmacistDashboard />}
            {role === Role.RADIOLOGIST && <RadiologistDashboard />}
            {role === Role.SUPPORT && <SupportDashboard />}
            {role === Role.PATIENT && <PatientDashboard />}

            {(role === Role.SUPER_ADMIN || role === Role.HOSPITAL_ADMIN) && <AdminDashboard />}

            {/* Fallback for other roles not yet implemented */}
            {![
                Role.DOCTOR, Role.NURSE, Role.RECEPTIONIST, Role.BILLING,
                Role.LAB_TECH, Role.PHARMACIST, Role.RADIOLOGIST, Role.SUPPORT,
                Role.PATIENT, Role.SUPER_ADMIN, Role.HOSPITAL_ADMIN
            ].includes(role as Role) && (
                    <div className="text-center py-20">
                        <h2 className="text-2xl font-bold text-gray-300">Dashboard Under Construction</h2>
                        <p className="text-gray-400">Role: {role}</p>
                    </div>
                )}
        </div>
    )
}
