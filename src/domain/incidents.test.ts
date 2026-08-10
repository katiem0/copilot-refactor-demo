import { describe, expect, it } from 'vitest'
import { evaluateIncident, initialIncidents, type Incident } from './incidents'

const incident = (overrides: Partial<Incident> = {}): Incident => ({
  id: 'INC-TEST',
  title: 'Test incident',
  service: 'Test service',
  severity: 'SEV-3',
  status: 'investigating',
  region: 'global',
  owner: 'Unassigned',
  startedAt: '09:00 UTC',
  minutesOpen: 10,
  errorRate: 0.5,
  affectedCustomers: 10,
  vipCustomers: 0,
  acknowledged: true,
  maintenanceWindow: false,
  ...overrides,
})

describe('evaluateIncident legacy behavior', () => {
  it('caps a broad SEV-1 outage at priority 100 and escalates it', () => {
    const decision = evaluateIncident(initialIncidents[0])

    expect(decision.priorityScore).toBe(100)
    expect(decision.responseTier).toBe('critical')
    expect(decision.slaMinutes).toBe(5)
    expect(decision.escalationTargets).toEqual([
      'Incident commander',
      'VP Engineering',
      'Customer success lead',
      'Strategic accounts team',
      'Engineering director',
    ])
    expect(decision.flags).toContain('SLA critically breached')
  })

  it('pages and escalates an unacknowledged incident beyond twice its SLA', () => {
    const decision = evaluateIncident(
      incident({ acknowledged: false, minutesOpen: 172 }),
    )

    expect(decision.priorityScore).toBe(35)
    expect(decision.nextActions[0]).toBe('Page the primary on-call')
    expect(decision.escalationTargets).toEqual([
      'On-call engineer',
      'On-call manager',
      'Engineering director',
    ])
    expect(decision.flags).toEqual([
      'Awaiting acknowledgement',
      'SLA critically breached',
    ])
  })

  it('suppresses a non-critical incident during planned maintenance', () => {
    const decision = evaluateIncident(
      incident({
        maintenanceWindow: true,
        vipCustomers: 1,
        errorRate: 2.8,
      }),
    )

    expect(decision.priorityScore).toBe(2)
    expect(decision.responseTier).toBe('observe')
    expect(decision.flags).toContain('Active maintenance window')
    expect(decision.customerMessage).toContain('Planned maintenance')
  })

  it('short-circuits escalation for resolved incidents', () => {
    const decision = evaluateIncident(
      incident({
        status: 'resolved',
        severity: 'SEV-1',
        errorRate: 99,
        affectedCustomers: 50000,
      }),
    )

    expect(decision.priorityScore).toBe(0)
    expect(decision.slaMinutes).toBe(0)
    expect(decision.escalationTargets).toEqual([])
    expect(decision.nextActions).toContain('Schedule a learning review')
  })
})