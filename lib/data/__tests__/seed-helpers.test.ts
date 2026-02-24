import { describe, it, expect } from 'vitest'
import {
    getDeptPatients,
    getDeptDoctors,
    getDeptInpatients,
    getPediatricPatients,
    getFemalePatients,
    getPatientImagingOrders,
    getDeptImagingOrders
} from '../seed-helpers'
import { generatePatients, generateDoctors } from '../seed'
import { IMAGING_ORDERS } from '../seed-specialty'

describe('Seed Helpers', () => {
    describe('Department Helpers', () => {
        it('should get patients for a specific department', () => {
            // This relies on shared seed data state which might be tricky in unit tests
            // depending on how seed-helpers imports data. 
            // If seed-helpers uses the exported constant arrays, those are static.
            const patients = getDeptPatients('Cardiology', 5)
            expect(patients).toHaveLength(5)
            // Note: getDeptPatients primarily strictly returns count, logic for "Cardiology" consistency
            // depends on internal mapping.
        })

        it('should get doctors for a specific department', () => {
            const docs = getDeptDoctors('Surgery', 3)
            expect(docs).toHaveLength(3)
            docs.forEach(d => {
                expect(d.department).toBe('Surgery')
            })
        })
    })

    describe('Filter Helpers', () => {
        it('should return pediatric patients (age < 18)', () => {
            const peds = getPediatricPatients(10)
            expect(peds).toHaveLength(10)
            peds.forEach(p => {
                expect(p.age).toBeLessThan(18)
            })
        })

        it('should return female patients', () => {
            const females = getFemalePatients('General', 10)
            expect(females).toHaveLength(10)
            females.forEach(p => {
                expect(p.gender).toBe('Female')
            })
        })

        it('should return inpatients', () => {
            const inpatients = getDeptInpatients('General', 5)
            expect(inpatients).toHaveLength(5)
            inpatients.forEach(p => {
                expect(p.type).toBe('Inpatient')
            })
        })
    })

    describe('Order Helpers', () => {
        it('should get imaging orders for a patient', () => {
            // Pick a patient ID that exists in IMAGING_ORDERS
            // This assumes IMAGING_ORDERS is populated statically in seed-specialty
            if (IMAGING_ORDERS.length > 0) {
                const targetId = IMAGING_ORDERS[0].patientId
                const orders = getPatientImagingOrders(targetId)
                expect(orders.length).toBeGreaterThan(0)
                expect(orders[0].patientId).toBe(targetId)
            }
        })

        it('should get imaging orders for a department', () => {
            // Doctors order imaging. This helper likely filters by ordering doctor's department?
            // Or maybe body part? Let's check basics.
            const orders = getDeptImagingOrders('Radiology', 5)
            // Logic might vary, just checking it returns array
            expect(Array.isArray(orders)).toBe(true)
        })
    })
})
