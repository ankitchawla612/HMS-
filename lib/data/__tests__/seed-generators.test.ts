import { describe, it, expect } from 'vitest'
import {
    generatePatients,
    generateDoctors,
    generateNurses,
    generateStaff,
    generateAppointments,
    generateLabResults,
    generateInvoices,
    generateInventory,
    generateTriageEntries,
    Patient,
    Doctor
} from '../seed'
import { Role } from '../../rbac'

describe('Data Generators', () => {
    // Generate small datasets for testing
    const patients = generatePatients(10)
    const doctors = generateDoctors(5)

    describe('generatePatients', () => {
        it('should generate correct count', () => {
            expect(patients).toHaveLength(10)
        })

        it('should have valid fields', () => {
            const p = patients[0]
            expect(p.id).toMatch(/^P-\d{4}$/)
            expect(p.name).toBeTruthy()
            expect(['Male', 'Female']).toContain(p.gender)
            expect(['Active', 'Discharged', 'Follow-up']).toContain(p.status)
        })

        it('should assign reasonable DOB based on age', () => {
            const p = patients[0]
            const currentYear = 2026
            const dobYear = new Date(p.dob).getFullYear()
            expect(dobYear).toBe(currentYear - p.age)
        })
    })

    describe('generateDoctors', () => {
        it('should generate correct count', () => {
            expect(doctors).toHaveLength(5)
        })

        it('should have valid department and specialty', () => {
            const d = doctors[0]
            expect(d.id).toMatch(/^D-\d{3}$/)
            expect(d.department).toBeTruthy()
            expect(d.specialty).toBeTruthy()
        })
    })

    describe('generateNurses', () => {
        it('should generate correct count', () => {
            const nurses = generateNurses(5)
            expect(nurses).toHaveLength(5)
            expect(nurses[0].id).toMatch(/^N-\d{3}$/)
        })
    })

    describe('generateStaff', () => {
        it('should generate correct count', () => {
            const staff = generateStaff(5)
            expect(staff).toHaveLength(5)
            expect(staff[0].id).toMatch(/^S-\d{3}$/)
        })
    })

    describe('generateAppointments', () => {
        const appointments = generateAppointments(patients, doctors, 20)

        it('should generate correct count', () => {
            expect(appointments).toHaveLength(20)
        })

        it('should link to valid patient and doctor', () => {
            const apt = appointments[0]
            const patientIds = patients.map(p => p.id)
            const doctorIds = doctors.map(d => d.id)

            expect(patientIds).toContain(apt.patientId)
            expect(doctorIds).toContain(apt.doctorId)
        })

        it('should have consistent times', () => {
            const apt = appointments[0]
            const [startH, startM] = apt.startTime.split(':').map(Number)
            const [endH, endM] = apt.endTime.split(':').map(Number)

            const startMinutes = startH * 60 + startM
            const endMinutes = endH * 60 + endM

            expect(endMinutes - startMinutes).toBe(apt.duration)
        })
    })

    describe('generateLabResults', () => {
        const results = generateLabResults(patients, doctors, 10)

        it('should generate correct count', () => {
            expect(results).toHaveLength(10)
        })

        it('should have valid status and values', () => {
            const res = results[0]
            expect(['Pending', 'Processing', 'Ready', 'Delivered']).toContain(res.status)

            if (res.status === 'Ready' || res.status === 'Delivered') {
                if (res.value !== undefined) {
                    expect(typeof res.value).toBe('number')
                }
            }
        })
    })

    describe('generateInvoices', () => {
        const invoices = generateInvoices(patients, 10)

        it('should generate correct count', () => {
            expect(invoices).toHaveLength(10)
        })

        it('should calculate totals correctly', () => {
            const inv = invoices[0]
            const calculatedTotal = inv.items.reduce((sum, item) => sum + item.amount, 0)
            // Use closeTo for float precision issues, though rates are integers here
            expect(inv.amount).toBe(calculatedTotal)
        })
    })

    describe('generateInventory', () => {
        const inventory = generateInventory()

        it('should return catalog items', () => {
            expect(inventory.length).toBeGreaterThan(0)
        })

        it('should set status based on stock and expiry', () => {
            const item = inventory[0]
            expect(['Normal', 'Low', 'Expiring', 'Out']).toContain(item.status)
            if (item.stock === 0) {
                expect(item.status).toBe('Out')
            }
        })
    })

    describe('generateTriageEntries', () => {
        const entries = generateTriageEntries(patients, 10)

        it('should generate correct count', () => {
            expect(entries).toHaveLength(10)
        })

        it('should assign priority and symptoms', () => {
            const entry = entries[0]
            expect(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).toContain(entry.priority)
            expect(entry.symptoms.length).toBeGreaterThan(0)
        })
    })
})
