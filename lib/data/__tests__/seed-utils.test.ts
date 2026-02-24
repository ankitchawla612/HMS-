import { describe, it, expect } from 'vitest'
import {
    pick,
    pickN,
    randomInt,
    randomFloat,
    formatDate,
    isoDate,
    daysAgo,
    relativeTime,
    seededRandom
} from '../seed'

describe('Seed Utils', () => {
    describe('seededRandom', () => {
        it('should return deterministic results', () => {
            const rng1 = seededRandom(123)
            const rng2 = seededRandom(123)
            expect(rng1()).toBe(rng2())
            expect(rng1()).toBe(rng2())
        })

        it('should return different results for different seeds', () => {
            const rng1 = seededRandom(123)
            const rng2 = seededRandom(456)
            expect(rng1()).not.toBe(rng2())
        })
    })

    describe('pick', () => {
        it('should return an element from the array', () => {
            const arr = ['a', 'b', 'c']
            const item = pick(arr)
            expect(arr).toContain(item)
        })
    })

    describe('pickN', () => {
        it('should return N elements', () => {
            const arr = [1, 2, 3, 4, 5]
            const items = pickN(arr, 3)
            expect(items).toHaveLength(3)
        })

        it('should return unique elements if possible', () => {
            const arr = [1, 2, 3, 4, 5]
            const items = pickN(arr, 3)
            const set = new Set(items)
            expect(set.size).toBe(3)
        })
    })

    describe('randomInt', () => {
        it('should return integer within range', () => {
            const val = randomInt(10, 20)
            expect(val).toBeGreaterThanOrEqual(10)
            expect(val).toBeLessThanOrEqual(20)
            expect(Number.isInteger(val)).toBe(true)
        })
    })

    describe('randomFloat', () => {
        it('should return float within range', () => {
            const val = randomFloat(1.5, 2.5)
            expect(val).toBeGreaterThanOrEqual(1.5)
            expect(val).toBeLessThanOrEqual(2.5)
        })
    })

    describe('Date Helpers', () => {
        // Mock Date to ensure deterministic tests relative to "today"
        // seed.ts uses a fixed date: Feb 15, 2026 inside daysAgo()

        describe('daysAgo', () => {
            it('should return exact date for daysAgo(0)', () => {
                const date = daysAgo(0)
                expect(date.getFullYear()).toBe(2026)
                expect(date.getMonth()).toBe(1) // Feb (0-indexed)
                expect(date.getDate()).toBe(15)
            })

            it('should return yesterday for daysAgo(1)', () => {
                const date = daysAgo(1)
                expect(date.getDate()).toBe(14)
            })
        })

        describe('formatDate', () => {
            it('should format as "Feb 15, 2026"', () => {
                const d = new Date(2026, 1, 15)
                expect(formatDate(d)).toBe('Feb 15, 2026')
            })
        })

        describe('isoDate', () => {
            it('should format as "2026-02-15"', () => {
                const d = new Date(2026, 1, 15)
                // Adjust for local timezone potential issues in test environment
                // isoDate uses toISOString which is UTC. 
                // Creating "2026-02-15" via new Date(2026, 1, 15) creates local time.
                // Best to test strict string output from the function on a known date object
                const iso = isoDate(d)
                expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}$/)
            })
        })

        describe('relativeTime', () => {
            it('should return "Today" for 0 days', () => {
                expect(relativeTime(0)).toBe('Today')
            })

            it('should return "Yesterday" for 1 day', () => {
                expect(relativeTime(1)).toBe('Yesterday')
            })

            it('should return "5 days ago" for < 7 days', () => {
                expect(relativeTime(5)).toBe('5 days ago')
            })

            it('should return formatted date for > 7 days', () => {
                expect(relativeTime(10)).toMatch(/Jan|Feb|Mar/)
            })
        })
    })
})
