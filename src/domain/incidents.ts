export type Severity = 'SEV-1' | 'SEV-2' | 'SEV-3' | 'SEV-4'
export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved'

export interface Incident {
  id: string
  title: string
  service: string
  severity: Severity
  status: IncidentStatus
  region: string
  owner: string
  startedAt: string
  minutesOpen: number
  errorRate: number
  affectedCustomers: number
  vipCustomers: number
  acknowledged: boolean
  maintenanceWindow: boolean
}

export interface IncidentDecision {
  priorityScore: number
  responseTier: 'critical' | 'urgent' | 'standard' | 'observe'
  slaMinutes: number
  escalationTargets: string[]
  flags: string[]
  nextActions: string[]
  customerMessage: string
}

export const initialIncidents: Incident[] = [
  {
    id: 'INC-2481',
    title: 'Elevated checkout failures',
    service: 'Checkout API',
    severity: 'SEV-1',
    status: 'identified',
    region: 'us-east',
    owner: 'Maya Chen',
    startedAt: '08:42 UTC',
    minutesOpen: 38,
    errorRate: 18.7,
    affectedCustomers: 12480,
    vipCustomers: 14,
    acknowledged: true,
    maintenanceWindow: false,
  },
  {
    id: 'INC-2479',
    title: 'Webhook delivery latency',
    service: 'Events Gateway',
    severity: 'SEV-2',
    status: 'monitoring',
    region: 'eu-west',
    owner: 'Jon Bell',
    startedAt: '07:55 UTC',
    minutesOpen: 85,
    errorRate: 4.2,
    affectedCustomers: 640,
    vipCustomers: 2,
    acknowledged: true,
    maintenanceWindow: false,
  },
  {
    id: 'INC-2477',
    title: 'Delayed analytics exports',
    service: 'Reporting',
    severity: 'SEV-3',
    status: 'investigating',
    region: 'global',
    owner: 'Unassigned',
    startedAt: '06:28 UTC',
    minutesOpen: 172,
    errorRate: 1.4,
    affectedCustomers: 86,
    vipCustomers: 0,
    acknowledged: false,
    maintenanceWindow: false,
  },
  {
    id: 'INC-2472',
    title: 'Search index saturation',
    service: 'Catalog Search',
    severity: 'SEV-2',
    status: 'resolved',
    region: 'ap-south',
    owner: 'Priya Raman',
    startedAt: '03:10 UTC',
    minutesOpen: 64,
    errorRate: 0.1,
    affectedCustomers: 2100,
    vipCustomers: 4,
    acknowledged: true,
    maintenanceWindow: false,
  },
  {
    id: 'INC-2468',
    title: 'Planned database failover',
    service: 'Ledger Store',
    severity: 'SEV-3',
    status: 'monitoring',
    region: 'us-west',
    owner: 'Luis Ortega',
    startedAt: '02:30 UTC',
    minutesOpen: 24,
    errorRate: 2.8,
    affectedCustomers: 42,
    vipCustomers: 1,
    acknowledged: true,
    maintenanceWindow: true,
  },
]

// Deliberately preserved legacy policy engine: workshop exercises characterize it before changing it.
export function evaluateIncident(incident: Incident): IncidentDecision {
  let priorityScore = 0
  let responseTier: IncidentDecision['responseTier']
  let slaMinutes: number
  const escalationTargets: string[] = []
  const flags: string[] = []
  const nextActions: string[] = []
  let customerMessage = 'No customer communication is required at this time.'

  if (incident.status === 'resolved') {
    responseTier = 'observe'
    slaMinutes = 0
    priorityScore = 0
    nextActions.push('Confirm recovery metrics for 30 minutes')
    nextActions.push('Schedule a learning review')
    customerMessage = 'Service has recovered. We are monitoring stability.'
  } else {
    if (incident.severity === 'SEV-1') {
      priorityScore += 60
      responseTier = 'critical'
      slaMinutes = 5
      escalationTargets.push('Incident commander')
      escalationTargets.push('VP Engineering')
      nextActions.push('Open an incident bridge')
      nextActions.push('Freeze related deployments')
      customerMessage = 'We are investigating a critical service disruption.'
    } else if (incident.severity === 'SEV-2') {
      priorityScore += 35
      responseTier = 'urgent'
      slaMinutes = 15
      escalationTargets.push('Service owner')
      nextActions.push('Assign an incident commander')
      customerMessage = 'We are investigating degraded service performance.'
    } else if (incident.severity === 'SEV-3') {
      priorityScore += 15
      responseTier = 'standard'
      slaMinutes = 60
      escalationTargets.push('On-call engineer')
      nextActions.push('Review recent changes')
    } else {
      priorityScore += 5
      responseTier = 'observe'
      slaMinutes = 240
      nextActions.push('Track in the service backlog')
    }

    if (incident.affectedCustomers > 10000) {
      priorityScore += 20
      flags.push('Broad customer impact')
      escalationTargets.push('Customer success lead')
      nextActions.push('Publish a status page update')
    } else if (incident.affectedCustomers > 1000) {
      priorityScore += 12
      flags.push('Material customer impact')
      nextActions.push('Draft a status page update')
    } else if (incident.affectedCustomers > 100) {
      priorityScore += 6
    }

    if (incident.vipCustomers > 0) {
      priorityScore += Math.min(incident.vipCustomers * 2, 10)
      flags.push(`${incident.vipCustomers} priority accounts affected`)
      escalationTargets.push('Strategic accounts team')
      if (incident.vipCustomers >= 5) {
        nextActions.push('Prepare priority account outreach')
      }
    }

    if (incident.errorRate >= 10) {
      priorityScore += 15
      flags.push('Error budget burn')
      nextActions.push('Evaluate rollback or traffic shift')
    } else if (incident.errorRate >= 3) {
      priorityScore += 8
      flags.push('Elevated error rate')
    }

    if (!incident.acknowledged) {
      priorityScore += 10
      flags.push('Awaiting acknowledgement')
      nextActions.unshift('Page the primary on-call')
      if (incident.minutesOpen > slaMinutes) {
        escalationTargets.push('On-call manager')
      }
    }

    if (incident.minutesOpen > slaMinutes * 2) {
      priorityScore += 10
      flags.push('SLA critically breached')
      escalationTargets.push('Engineering director')
    } else if (incident.minutesOpen > slaMinutes) {
      priorityScore += 5
      flags.push('SLA breached')
    }

    if (incident.maintenanceWindow) {
      priorityScore -= 15
      flags.push('Active maintenance window')
      if (incident.severity !== 'SEV-1') {
        responseTier = 'observe'
        customerMessage = 'Planned maintenance is in progress. We are monitoring impact.'
      }
    }
  }

  return {
    priorityScore: Math.max(0, Math.min(priorityScore, 100)),
    responseTier,
    slaMinutes,
    escalationTargets: [...new Set(escalationTargets)],
    flags,
    nextActions,
    customerMessage,
  }
}