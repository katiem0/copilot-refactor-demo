import { startTransition, useDeferredValue, useState } from 'react'
import {
  Activity,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  Command,
  Gauge,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  RadioTower,
  Search,
  Settings,
  ShieldCheck,
  Siren,
  Users,
  X,
} from 'lucide-react'
import {
  evaluateIncident,
  initialIncidents,
  type Incident,
  type IncidentStatus,
} from './domain/incidents'
import './App.css'

type QueueFilter = 'active' | 'all' | IncidentStatus
type DetailTab = 'overview' | 'timeline' | 'runbook'

const numberFormatter = new Intl.NumberFormat('en-US')

function App() {
  const [incidents, setIncidents] = useState(initialIncidents)
  const [selectedId, setSelectedId] = useState(initialIncidents[0].id)
  const [filter, setFilter] = useState<QueueFilter>('active')
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<DetailTab>('overview')
  const [completedActions, setCompletedActions] = useState<string[]>([])
  const [railOpen, setRailOpen] = useState(false)
  const deferredSearch = useDeferredValue(search)

  const filteredIncidents = incidents.filter((incident) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && incident.status !== 'resolved') ||
      incident.status === filter
    const query = deferredSearch.trim().toLowerCase()
    const matchesSearch =
      !query ||
      `${incident.id} ${incident.title} ${incident.service} ${incident.owner}`
        .toLowerCase()
        .includes(query)
    return matchesFilter && matchesSearch
  })

  const selectedIncident =
    incidents.find((incident) => incident.id === selectedId) ?? incidents[0]
  const decision = evaluateIncident(selectedIncident)
  const activeCount = incidents.filter((incident) => incident.status !== 'resolved').length
  const criticalCount = incidents.filter(
    (incident) => incident.status !== 'resolved' && incident.severity === 'SEV-1',
  ).length
  const impactedCustomers = incidents
    .filter((incident) => incident.status !== 'resolved')
    .reduce((total, incident) => total + incident.affectedCustomers, 0)

  function updateIncident(patch: Partial<Incident>) {
    setIncidents((current) =>
      current.map((incident) =>
        incident.id === selectedIncident.id ? { ...incident, ...patch } : incident,
      ),
    )
  }

  function selectIncident(id: string) {
    setSelectedId(id)
    setTab('overview')
    setCompletedActions([])
  }

  function toggleAction(action: string) {
    setCompletedActions((current) =>
      current.includes(action)
        ? current.filter((item) => item !== action)
        : [...current, action],
    )
  }

  return (
    <div className="app-shell">
      <aside className={railOpen ? 'nav-rail nav-rail--open' : 'nav-rail'}>
        <div className="brand-mark" aria-label="Relay operations">
          <Command size={21} strokeWidth={2.5} />
        </div>
        <nav aria-label="Primary navigation">
          <a className="rail-link rail-link--active" href="#queue"><Siren size={19} /><span>Incidents</span></a>
          <a className="rail-link" href="#overview"><LayoutDashboard size={19} /><span>Overview</span></a>
          <a className="rail-link" href="#runbook"><ShieldCheck size={19} /><span>Runbooks</span></a>
          <a className="rail-link" href="#services"><Activity size={19} /><span>Services</span></a>
        </nav>
        <div className="rail-footer">
          <button className="icon-button" type="button" aria-label="Notifications"><Bell size={18} /><span className="notification-dot" /></button>
          <button className="icon-button" type="button" aria-label="Settings"><Settings size={18} /></button>
          <div className="avatar" title="Alex Morgan">AM</div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="topbar-title">
            <button className="icon-button mobile-menu" type="button" aria-label={railOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setRailOpen((open) => !open)}>
              {railOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div><span className="eyebrow">Relay Operations</span><h1>Incident command</h1></div>
          </div>
          <div className="system-state"><span className="pulse-dot" />On-call system operational</div>
        </header>

        <section className="metrics" aria-label="Incident summary">
          <article><span>Active incidents</span><strong>{activeCount}</strong><small><RadioTower size={14} /> Across 4 regions</small></article>
          <article><span>Critical now</span><strong className="metric-critical">{criticalCount}</strong><small><CircleAlert size={14} /> Immediate response</small></article>
          <article><span>Customers affected</span><strong>{numberFormatter.format(impactedCustomers)}</strong><small><Users size={14} /> Estimated live impact</small></article>
          <article><span>Mean acknowledge</span><strong>4m 12s</strong><small className="metric-positive"><Gauge size={14} /> 18% faster this week</small></article>
        </section>

        <section className="command-grid">
          <div className="incident-queue" id="queue">
            <div className="panel-heading">
              <div><span className="eyebrow">Live queue</span><h2>Incidents</h2></div>
              <span className="count-badge">{filteredIncidents.length}</span>
            </div>
            <div className="queue-tools">
              <label className="search-field"><Search size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search incidents" aria-label="Search incidents" /></label>
              <div className="segmented-control" aria-label="Filter incidents">
                {(['active', 'all', 'resolved'] as QueueFilter[]).map((option) => (
                  <button className={filter === option ? 'selected' : ''} type="button" key={option} onClick={() => startTransition(() => setFilter(option))}>
                    {option[0].toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="incident-list">
              {filteredIncidents.map((incident) => {
                const itemDecision = evaluateIncident(incident)
                return (
                  <button type="button" key={incident.id} className={selectedIncident.id === incident.id ? 'incident-row incident-row--selected' : 'incident-row'} onClick={() => selectIncident(incident.id)}>
                    <span className={`severity-stripe severity-${incident.severity.toLowerCase()}`} />
                    <span className="incident-copy">
                      <span className="incident-line"><span className={`severity-label severity-label--${incident.severity.toLowerCase()}`}>{incident.severity}</span><span className="incident-id">{incident.id}</span><span className="incident-age"><Clock3 size={12} /> {incident.minutesOpen}m</span></span>
                      <strong>{incident.title}</strong>
                      <span className="incident-meta">{incident.service} <i /> {incident.region} <i /> Score {itemDecision.priorityScore}</span>
                    </span>
                    <ChevronRight size={17} className="row-chevron" />
                  </button>
                )
              })}
              {filteredIncidents.length === 0 && <div className="empty-state"><Search size={22} /><strong>No matching incidents</strong><span>Try another filter or search term.</span></div>}
            </div>
          </div>

          <div className="incident-detail" id="overview">
            <div className="detail-header">
              <div>
                <div className="detail-kicker"><span className={`severity-label severity-label--${selectedIncident.severity.toLowerCase()}`}>{selectedIncident.severity}</span><span>{selectedIncident.id}</span><span className={`status status--${selectedIncident.status}`}>{selectedIncident.status}</span></div>
                <h2>{selectedIncident.title}</h2>
                <p>{selectedIncident.service} · {selectedIncident.region} · Started {selectedIncident.startedAt}</p>
              </div>
              <div className="detail-actions">
                {!selectedIncident.acknowledged && selectedIncident.status !== 'resolved' && <button className="button button--secondary" type="button" onClick={() => updateIncident({ acknowledged: true, owner: 'Alex Morgan' })}><Check size={16} /> Acknowledge</button>}
                {selectedIncident.status !== 'resolved' && <button className="button button--primary" type="button" onClick={() => updateIncident({ status: 'resolved', errorRate: 0 })}><CheckCircle2 size={16} /> Resolve</button>}
              </div>
            </div>
            <div className="detail-tabs" role="tablist" aria-label="Incident detail views">
              {(['overview', 'timeline', 'runbook'] as DetailTab[]).map((detailTab) => <button key={detailTab} type="button" role="tab" aria-selected={tab === detailTab} className={tab === detailTab ? 'active' : ''} onClick={() => setTab(detailTab)}>{detailTab[0].toUpperCase() + detailTab.slice(1)}</button>)}
            </div>

            {tab === 'overview' && (
              <div className="detail-body overview-grid">
                <section className="decision-panel">
                  <div className="section-title"><div><Activity size={17} /><h3>Response decision</h3></div><span className={`tier tier--${decision.responseTier}`}>{decision.responseTier}</span></div>
                  <div className="decision-stats"><div><span>Priority score</span><strong>{decision.priorityScore}<small>/100</small></strong></div><div><span>Response SLA</span><strong>{decision.slaMinutes === 0 ? 'Closed' : `${decision.slaMinutes} min`}</strong></div><div><span>Current error rate</span><strong>{selectedIncident.errorRate}%</strong></div></div>
                  <div className="score-track"><span style={{ width: `${decision.priorityScore}%` }} /></div>
                  <div className="flag-list">{decision.flags.map((flag) => <span key={flag}><CircleAlert size={13} /> {flag}</span>)}{decision.flags.length === 0 && <span className="clear-flag"><Check size={13} /> No active risk flags</span>}</div>
                </section>
                <section className="impact-panel">
                  <div className="section-title"><div><Users size={17} /><h3>Impact</h3></div></div>
                  <dl className="impact-list"><div><dt>Customers</dt><dd>{numberFormatter.format(selectedIncident.affectedCustomers)}</dd></div><div><dt>Priority accounts</dt><dd>{selectedIncident.vipCustomers}</dd></div><div><dt>Incident owner</dt><dd>{selectedIncident.owner}</dd></div><div><dt>Acknowledged</dt><dd>{selectedIncident.acknowledged ? 'Yes' : 'No'}</dd></div></dl>
                </section>
                <section className="message-panel"><div className="section-title"><div><MessageSquareText size={17} /><h3>Customer update</h3></div></div><blockquote>{decision.customerMessage}</blockquote><button className="text-button" type="button">Open communications <ChevronRight size={15} /></button></section>
                <section className="escalation-panel"><div className="section-title"><div><RadioTower size={17} /><h3>Escalation path</h3></div></div><div className="escalation-list">{decision.escalationTargets.map((target, index) => <div key={target}><span>{index + 1}</span><strong>{target}</strong>{index === 0 && <small>Notified</small>}</div>)}{decision.escalationTargets.length === 0 && <p>No escalation required.</p>}</div></section>
              </div>
            )}

            {tab === 'timeline' && (
              <div className="detail-body timeline-view">
                <div className="timeline-item timeline-item--latest"><span><Activity size={15} /></span><div><strong>Policy decision recalculated</strong><p>Priority {decision.priorityScore}; response tier set to {decision.responseTier}.</p><small>Just now · Automation</small></div></div>
                <div className="timeline-item"><span><Users size={15} /></span><div><strong>{selectedIncident.owner} assigned as owner</strong><p>Incident ownership and escalation path confirmed.</p><small>12 minutes ago</small></div></div>
                <div className="timeline-item"><span><CircleAlert size={15} /></span><div><strong>Incident created from service alert</strong><p>Error-rate threshold exceeded for {selectedIncident.service}.</p><small>{selectedIncident.minutesOpen} minutes ago</small></div></div>
              </div>
            )}

            {tab === 'runbook' && (
              <div className="detail-body runbook-view" id="runbook">
                <div className="runbook-heading"><div><span className="eyebrow">Recommended sequence</span><h3>{selectedIncident.service} response</h3></div><span>{completedActions.length}/{decision.nextActions.length} complete</span></div>
                {decision.nextActions.map((action, index) => {
                  const complete = completedActions.includes(action)
                  return <button className={complete ? 'runbook-step runbook-step--complete' : 'runbook-step'} type="button" key={action} onClick={() => toggleAction(action)}><span className="step-check">{complete ? <Check size={15} /> : index + 1}</span><span><strong>{action}</strong><small>{index === 0 ? 'Do this now' : 'Continue after the previous step'}</small></span></button>
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
