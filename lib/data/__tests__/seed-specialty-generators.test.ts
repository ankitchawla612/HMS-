import { describe, it, expect } from 'vitest'
import {
    generateImagingOrders,
    generateVitalSigns,
    generateNursingTasks,
    generateMedicationOrders,
    generateStaffShifts,
    generateEncounterRecords,
    ICD_CODES
} from '../seed-specialty'
import {
    generatePatients,
    generateDoctors,
    generateNurses,
    generateStaff
} from '../seed'

describe('Specialty Data Generators', () => {
    // Generate small datasets for testing
    const patients = generatePatients(10)
    const doctors = generateDoctors(5)
    const nurses = generateNurses(5)
    const staff = generateStaff(5)

    describe('generateImagingOrders', () => {
        const orders = generateImagingOrders(patients, doctors, 10)

        it('should generate correct count', () => {
            expect(orders).toHaveLength(10)
        })

        it('should have valid modality and priority', () => {
            const order = orders[0]
            expect(order.id).toMatch(/^IMG-\d{4}$/)
            expect(['X-Ray', 'CT', 'MRI', 'Ultrasound', 'Mammography']).toContain(order.modality)
            expect(['Routine', 'Urgent', 'STAT']).toContain(order.priority)
        })

        it('should link to valid doctor', () => {
            const order = orders[0]
            const doctorNames = doctors.map(d => d.name)
            expect(doctorNames).toContain(order.orderedBy)
        })
    })

    describe('generateVitalSigns', () => {
        const vitals = generateVitalSigns(patients, 20)

        it('should generate correct count', () => {
            expect(vitals).toHaveLength(20)
        })

        it('should have valid physiological ranges', () => {
            const v = vitals[0]
            expect(v.bpSystolic).toBeGreaterThan(60)
            expect(v.bpDiastolic).toBeGreaterThan(40)
            expect(v.spO2).toBeGreaterThan(90)
            expect(v.temperature).toBeGreaterThan(35)
        })
    })

    describe('generateNursingTasks', () => {
        const tasks = generateNursingTasks(patients, 15)

        it('should generate correct count', () => {
            expect(tasks).toHaveLength(15)
        })

        it('should have valid fields', () => {
            const t = tasks[0]
            expect(t.id).toMatch(/^TSK-\d{3}$/)
            expect(['Medication', 'Vitals', 'Wound Care', 'Assessment', 'IV Care']).toContain(t.type)
            expect(t.dueTime).toMatch(/^\d{1,2}:\d{2}$/)
        })
    })

    describe('generateMedicationOrders', () => {
        const meds = generateMedicationOrders(patients, doctors, 10)

        it('should generate correct count', () => {
            expect(meds).toHaveLength(10)
        })

        it('should have valid route and dosage', () => {
            const m = meds[0]
            expect(['Oral', 'IV', 'IM', 'Subcutaneous', 'Topical']).toContain(m.route)
            expect(m.dosage).toBeTruthy()
        })
    })

    describe('generateStaffShifts', () => {
        const shifts = generateStaffShifts(nurses, staff, 10)

        it('should generate correct count', () => {
            expect(shifts).toHaveLength(10)
        })

        it('should refer to valid staff members', () => {
            const s = shifts[0]
            const nurseIds = nurses.map(n => n.id)
            const staffIds = staff.map(st => st.id)
            expect([...nurseIds, ...staffIds]).toContain(s.staffId)
        })
    })

    describe('generateEncounterRecords', () => {
        const encs = generateEncounterRecords(patients, doctors, 10)

        it('should generate correct count', () => {
            expect(encs).toHaveLength(10)
        })

        it('should use valid ICD codes', () => {
            const e = encs[0]
            const validCodes = Object.values(ICD_CODES)
            expect(validCodes).toContain(e.icdCode)
        })

        it('should have valid disposition', () => {
            const e = encs[0]
            expect(['Admitted', 'Discharged', 'Transferred', 'Observation']).toContain(e.disposition)
        })
    })
})
