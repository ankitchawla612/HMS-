import { describe, it, expect } from 'vitest'
import { Role, PermissionLevel, hasModuleAccess, getFieldAccess } from '../rbac'

describe('RBAC System', () => {
    describe('hasModuleAccess', () => {
        it('should allow SUPER_ADMIN full access to everything', () => {
            expect(hasModuleAccess(Role.SUPER_ADMIN, 'dashboard')).toBe(true)
            expect(hasModuleAccess(Role.SUPER_ADMIN, 'administration')).toBe(true)
            expect(hasModuleAccess(Role.SUPER_ADMIN, 'finance')).toBe(true)
        })

        it('should allow DOCTOR full access to clinical modules', () => {
            expect(hasModuleAccess(Role.DOCTOR, 'clinical')).toBe(true)
            expect(hasModuleAccess(Role.DOCTOR, 'patients')).toBe(true)
        })

        it('should deny DOCTOR access to finance and admin', () => {
            expect(hasModuleAccess(Role.DOCTOR, 'finance')).toBe(false)
            expect(hasModuleAccess(Role.DOCTOR, 'administration')).toBe(false)
        })

        it('should allow NURSE view access to pharmacy', () => {
            expect(hasModuleAccess(Role.NURSE, 'pharmacy')).toBe(true)
        })

        it('should allow BILLING full access to finance', () => {
            expect(hasModuleAccess(Role.BILLING, 'finance')).toBe(true)
        })

        it('should allow PATIENT view access to most modules', () => {
            expect(hasModuleAccess(Role.PATIENT, 'dashboard')).toBe(true)
            expect(hasModuleAccess(Role.PATIENT, 'clinical')).toBe(true)
        })

        it('should deny PATIENT access to admin', () => {
            expect(hasModuleAccess(Role.PATIENT, 'administration')).toBe(false)
        })

        it('should return false for unknown modules', () => {
            expect(hasModuleAccess(Role.DOCTOR, 'unknown-module')).toBe(false)
        })

        it('should return false for unknown roles', () => {
            // @ts-ignore
            expect(hasModuleAccess('UNKNOWN_ROLE', 'dashboard')).toBe(false)
        })
    })

    describe('getFieldAccess', () => {
        it('should allow DOCTOR to edit clinicalNotes', () => {
            expect(getFieldAccess(Role.DOCTOR, 'clinicalNotes')).toBe('E')
        })

        it('should allow DOCTOR to view labResults', () => {
            expect(getFieldAccess(Role.DOCTOR, 'labResults')).toBe('V')
        })

        it('should deny DOCTOR access to billing', () => {
            expect(getFieldAccess(Role.DOCTOR, 'billing')).toBe('X')
        })

        it('should allow BILLING to edit billing and insurance', () => {
            expect(getFieldAccess(Role.BILLING, 'billing')).toBe('E')
            expect(getFieldAccess(Role.BILLING, 'insurance')).toBe('E')
        })

        it('should deny BILLING access to clinicalNotes', () => {
            expect(getFieldAccess(Role.BILLING, 'clinicalNotes')).toBe('X')
        })

        it('should allow RECEPTIONIST to edit demographics', () => {
            expect(getFieldAccess(Role.RECEPTIONIST, 'phone')).toBe('E')
            expect(getFieldAccess(Role.RECEPTIONIST, 'address')).toBe('E')
        })

        it('should return X (No Access) for unknown fields', () => {
            expect(getFieldAccess(Role.DOCTOR, 'unknown-field')).toBe('X')
        })

        it('should return X (No Access) for unknown roles', () => {
            // @ts-ignore
            expect(getFieldAccess('UNKNOWN_ROLE', 'name')).toBe('X')
        })
    })
})
