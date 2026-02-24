import { renderHook, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useScopedData } from '../useScopedData'
import { Role } from '@/lib/rbac'

// 1. Hoist the mock data so it can be used in the factory
const { mockPatients, mockAppointments } = vi.hoisted(() => {
    return {
        mockPatients: [
            { id: 'P-1', name: 'Admin Patient', type: 'Inpatient', roomNumber: 'A100' },
            { id: 'P-2', name: 'Nurse Patient', type: 'Inpatient', roomNumber: 'B100' }
        ],
        mockAppointments: [
            { id: 'A-1', patientId: 'P-1', doctorId: 'D-1', department: 'Cardiology' }
        ]
    }
})

// 2. Mock Auth Context
const mockUseAuth = vi.fn()
vi.mock('@/context/AuthContext', () => ({
    useAuth: () => mockUseAuth()
}))

// 3. Mock Seed Data Module
vi.mock('@/lib/data/seed', async (importOriginal) => {
    return {
        generatePatients: vi.fn(() => mockPatients),
        generateAppointments: vi.fn(() => mockAppointments),
        generateDoctors: vi.fn(() => []),
        generateLabResults: vi.fn(() => []),
        generateInvoices: vi.fn(() => []),
        Role: (await importOriginal<any>()).Role
    }
})

describe('useScopedData Hook', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should return empty data if no user', async () => {
        mockUseAuth.mockReturnValue({ user: null, isLoading: false })

        const { result } = renderHook(() => useScopedData())

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false)
        })

        expect(result.current.scopedPatients).toEqual([])
    })

    it('should return all filtered data for SUPER_ADMIN', async () => {
        mockUseAuth.mockReturnValue({
            user: { id: 'admin', role: Role.SUPER_ADMIN },
            isLoading: false
        })

        const { result } = renderHook(() => useScopedData())

        await waitFor(() => {
            expect(result.current.scopedPatients).toHaveLength(mockPatients.length)
        })
    })

    it('should filter patients for NURSE (Ward B)', async () => {
        mockUseAuth.mockReturnValue({
            user: {
                id: 'nurse',
                role: Role.NURSE,
                assignedWard: 'Ward B'
            },
            isLoading: false
        })

        const { result } = renderHook(() => useScopedData())

        await waitFor(() => {
            expect(result.current.scopedPatients).toHaveLength(1)
            expect(result.current.scopedPatients[0].id).toBe('P-2')
        })
    })

    it('should handle loading state', () => {
        mockUseAuth.mockReturnValue({ user: null, isLoading: true })
        const { result } = renderHook(() => useScopedData())
        expect(result.current.isLoading).toBe(true)
    })
})
