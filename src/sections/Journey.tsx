import { useState } from 'react'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { journey } from '../content/journey'
import type { TimelineEntry } from '../content/types'

type Filter = 'all' | TimelineEntry['kind']

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'study', label: 'Study' },
  { value: 'work', label: 'Work' },
]

export function Journey() {
  const [filter, setFilter] = useState<Filter>('all')
  const entries = journey.filter((entry) => filter === 'all' || entry.kind === filter)

  return (
    <section id="journey" className="section" tabIndex={-1} aria-labelledby="journey-title">
      <SectionHeading number="03" id="journey-title" title="The journey so far" lede="Study and work, newest first." />

      <div className="chips" role="group" aria-label="Filter timeline">
        {FILTERS.map(({ value, label }) => (
          <button key={value} type="button" className="chip" aria-pressed={filter === value} onClick={() => setFilter(value)}>
            {label}
          </button>
        ))}
      </div>

      <ol className="ledger">
        {entries.map((entry) => (
          <li key={entry.id}>
            <Reveal className="ledger-row">
              <p className="ledger-period">{entry.period}</p>
              <div>
                <h3>{entry.title}</h3>
                <p className="ledger-org">{entry.org}</p>
                <p className="ledger-summary">{entry.summary}</p>
              </div>
              <span className={`tag tag--${entry.kind}`}>{entry.kind === 'study' ? 'Study' : 'Work'}</span>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
