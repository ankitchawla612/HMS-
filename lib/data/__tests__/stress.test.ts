import { describe, it, expect } from 'vitest'
import {
    generatePatients,
    generateAppointments,
    generateLabResults,
    generateDoctors
} from '../seed'

describe('Stress Tests (Performance)', () => {
    // Increase timeout for stress tests
    const STRESS_COUNT = 10000
    const TIMEOUT_MS = 2000 // 2 seconds total allowance, strict target is lower

    it(`should generate ${STRESS_COUNT} patients within 500ms`, () => {
        const start = performance.now()
        const patients = generatePatients(STRESS_COUNT)
        const end = performance.now()
        const duration = end - start

        console.log(`Generated ${STRESS_COUNT} patients in ${duration.toFixed(2)}ms`)

        expect(patients).toHaveLength(STRESS_COUNT)
        expect(duration).toBeLessThan(500)
    })

    it(`should generate ${STRESS_COUNT} lab results within 500ms`, () => {
        const patients = generatePatients(100) // Base patients
        const doctors = generateDoctors(10)   // Base doctors

        const start = performance.now()
        const results = generateLabResults(patients, doctors, STRESS_COUNT)
        const end = performance.now()
        const duration = end - start

        console.log(`Generated ${STRESS_COUNT} lab results in ${duration.toFixed(2)}ms`)

        expect(results).toHaveLength(STRESS_COUNT)
        expect(duration).toBeLessThan(500)
    })

    it(`should generate ${STRESS_COUNT} appointments within 1000ms`, () => {
        const patients = generatePatients(100)
        const doctors = generateDoctors(50)

        const start = performance.now()
        const appointments = generateAppointments(patients, doctors, STRESS_COUNT)
        const end = performance.now()
        const duration = end - start

        console.log(`Generated ${STRESS_COUNT} appointments in ${duration.toFixed(2)}ms`)

        expect(appointments).toHaveLength(STRESS_COUNT)
        expect(duration).toBeLessThan(1000)
    })
})
