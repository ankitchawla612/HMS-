import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import Dashboard from '@/app/[locale]/dashboard/page'
import { Role } from '@/lib/rbac'

// Mock components with NAMED exports to match the component imports
vi.mock('@/components/dashboards/AdminDashboard', () => ({ AdminDashboard: () => <div data-testid="admin-dashboard">Admin Mock</div> }))
vi.mock('@/components/dashboards/DoctorDashboard', () => ({ DoctorDashboard: () => <div data-testid="doctor-dashboard">Doctor Mock</div> }))
vi.mock('@/components/dashboards/NurseDashboard', () => ({ NurseDashboard: () => <div data-testid="nurse-dashboard">Nurse Mock</div> }))

// Mock Auth Context
const mockUseAuth = vi.fn()
vi.mock('@/context/AuthContext', () => ({
    useAuth: () => mockUseAuth()
}))

// Mock Navigation (Next.js 13+)
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
    usePathname: () => '/dashboard',
    useSearchParams: () => new URLSearchParams()
}))

describe('Dashboard Page Smoke Tests', () => {
    it('renders Admin Dashboard for SUPER_ADMIN', () => {
        mockUseAuth.mockReturnValue({ role: Role.SUPER_ADMIN, user: { id: 'admin' }, isLoading: false })
        render(<Dashboard />)
        expect(screen.getByTestId('admin-dashboard')).toBeDefined()
    })

    it('renders Doctor Dashboard for DOCTOR', () => {
        mockUseAuth.mockReturnValue({ role: Role.DOCTOR, user: { id: 'doc' }, isLoading: false })
        render(<Dashboard />)
        expect(screen.getByTestId('doctor-dashboard')).toBeDefined()
    })

    it('renders Nurse Dashboard for NURSE', () => {
        mockUseAuth.mockReturnValue({ role: Role.NURSE, user: { id: 'nurse' }, isLoading: false })
        render(<Dashboard />)
        expect(screen.getByTestId('nurse-dashboard')).toBeDefined()
    })
})
