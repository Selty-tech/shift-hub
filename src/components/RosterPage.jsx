import { useMemo, useState } from 'react'
import Icon from './Icon'
import { createMonthlyRoster, rosterShiftTypes } from '../rosterData'
import { dateFromKey, formatFullDate, localDateKey } from '../utils'

const weekdayNames = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

function monthKeyFor(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function shiftMonth(monthKey, amount) {
  const [year, month] = monthKey.split('-').map(Number)
  const date = new Date(year, month - 1 + amount, 1)
  return monthKeyFor(date)
}

function shiftDescription(code) {
  const shift = rosterShiftTypes[code]
  return shift.time ? `${shift.label}, ${shift.time} Uhr` : shift.label
}

function shiftClass(code) {
  return `roster-code-${rosterShiftTypes[code].color}`
}

export default function RosterPage() {
  const [today] = useState(() => new Date())
  const todayKey = localDateKey(today)
  const [monthKey, setMonthKey] = useState(() => monthKeyFor(today))
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const roster = useMemo(() => createMonthlyRoster(monthKey), [monthKey])
  const firstDay = new Date(roster.year, roster.month - 1, 1)
  const leadingDays = (firstDay.getDay() + 6) % 7
  const monthLabel = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' }).format(firstDay)
  const selectedDay = dateFromKey(selectedDate).getDate()
  const selectedMembers = roster.team.map((member) => ({
    ...member,
    code: member.shifts[selectedDay - 1],
  }))
  const workingMembers = selectedMembers.filter((member) => !['-', 'U'].includes(member.code))
  const dayKey = (day) => `${monthKey}-${String(day).padStart(2, '0')}`

  function chooseMonth(value) {
    if (!/^\d{4}-\d{2}$/.test(value)) return
    setMonthKey(value)
    setSelectedDate(`${value}-01`)
  }

  function chooseToday() {
    setMonthKey(monthKeyFor(today))
    setSelectedDate(todayKey)
  }

  return (
    <section className="roster-page" aria-labelledby="roster-title">
      <div className="page-heading">
        <p className="eyebrow">Dienstplan · Portfolio-Demo</p>
        <h1 id="roster-title">Monatsübersicht</h1>
        <p>Fiktive Team- und persönliche Schichten. Wähle einen Monat oder Tag, um die Besetzung anzusehen.</p>
      </div>

      <section className="card roster-toolbar" aria-label="Monat auswählen">
        <div className="roster-month-heading">
          <span className="eyebrow">Dienstplan</span>
          <h2>{monthLabel}</h2>
        </div>
        <div className="roster-month-controls">
          <button className="icon-button" type="button" onClick={() => chooseMonth(shiftMonth(monthKey, -1))} aria-label="Vorheriger Monat">
            <Icon name="left" />
          </button>
          <label className="roster-month-field">
            <span className="sr-only">Monat auswählen</span>
            <input type="month" value={monthKey} onChange={(event) => chooseMonth(event.target.value)} />
          </label>
          <button className="today-button" type="button" onClick={chooseToday}>Heute</button>
          <button className="icon-button" type="button" onClick={() => chooseMonth(shiftMonth(monthKey, 1))} aria-label="Nächster Monat">
            <Icon name="right" />
          </button>
        </div>
      </section>

      <div className="roster-overview-grid">
        <section className="card roster-personal-card" aria-labelledby="personal-roster-title">
          <div className="roster-section-heading">
            <div>
              <p className="eyebrow">Persönlicher Monatsplan</p>
              <h2 id="personal-roster-title">Erika Musterfrau</h2>
            </div>
            <span className="roster-demo-tag">Fiktiv</span>
          </div>
          <div className="roster-calendar" role="group" aria-label={`Persönlicher Dienstplan für ${monthLabel}`}>
            {weekdayNames.map((day) => <span className="roster-weekday" key={day}>{day}</span>)}
            {Array.from({ length: leadingDays }, (_, index) => <span className="roster-calendar-empty" key={`empty-${index}`} aria-hidden="true" />)}
            {roster.days.map((day) => {
              const date = dayKey(day)
              const code = roster.team[0].shifts[day - 1]
              const isSelected = selectedDate === date
              const isToday = todayKey === date
              return (
                <button
                  className={`roster-calendar-day ${isSelected ? 'roster-calendar-day-selected' : ''} ${isToday ? 'roster-calendar-day-today' : ''}`}
                  type="button"
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  aria-pressed={isSelected}
                  aria-label={`${formatFullDate(date)}: ${shiftDescription(code)}${isToday ? ', heute' : ''}`}
                >
                  <span className="roster-calendar-date">{day}</span>
                  <span className={`roster-shift-badge ${shiftClass(code)}`}>{code === '-' ? 'Frei' : code}</span>
                </button>
              )
            })}
          </div>
          <p className="roster-card-note">Tippe auf einen Tag, um die Teamübersicht zu öffnen.</p>
        </section>

        <section className="card roster-day-card" aria-labelledby="roster-day-title">
          <div className="roster-section-heading">
            <div>
              <p className="eyebrow">Team am ausgewählten Tag</p>
              <h2 id="roster-day-title">{formatFullDate(selectedDate)}</h2>
            </div>
            <span className="status-pill status-good">{workingMembers.length} geplant</span>
          </div>
          <ul className="roster-coverage-list">
            {workingMembers.map((member) => (
              <li key={member.id}>
                <span className="roster-coverage-person"><strong>{member.name}</strong><small>{member.role}</small></span>
                <span className={`roster-shift-badge ${shiftClass(member.code)}`} aria-label={shiftDescription(member.code)}>{member.code}</span>
              </li>
            ))}
          </ul>
          <p className="roster-card-note">{selectedMembers.length - workingMembers.length} Personen sind frei oder im Urlaub.</p>
        </section>
      </div>

      <section className="card roster-matrix-card" aria-labelledby="team-roster-title">
        <div className="roster-section-heading roster-matrix-heading">
          <div>
            <p className="eyebrow">Teamübersicht</p>
            <h2 id="team-roster-title">Schichten im {monthLabel}</h2>
          </div>
          <span className="roster-matrix-hint">Seitlich wischen für alle Tage</span>
        </div>
        <div className="roster-legend" aria-label="Schicht-Legende">
          {Object.entries(rosterShiftTypes).map(([code, shift]) => (
            <span key={code}><i className={`roster-legend-dot ${shiftClass(code)}`} />{code === '-' ? 'Frei' : code} · {shift.label}</span>
          ))}
        </div>
        <div className="roster-table-scroll" role="region" aria-label={`Team-Dienstplan ${monthLabel}, horizontal scrollen`} tabIndex="0">
          <table className="roster-matrix-table">
            <thead>
              <tr>
                <th className="roster-name-column" scope="col">Mitarbeiter</th>
                {roster.days.map((day) => {
                  const date = dayKey(day)
                  const weekday = new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(dateFromKey(date)).replace('.', '')
                  return (
                    <th className={selectedDate === date ? 'roster-column-selected' : ''} scope="col" key={date}>
                      <span>{weekday}</span><strong>{day}</strong>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {roster.team.map((member) => (
                <tr key={member.id}>
                  <th className="roster-name-column" scope="row">
                    <strong>{member.name}</strong><small>{member.role}</small>
                  </th>
                  {member.shifts.map((code, index) => {
                    const date = dayKey(index + 1)
                    return (
                      <td className={selectedDate === date ? 'roster-column-selected' : ''} key={date}>
                        <button
                          className={`roster-table-shift ${shiftClass(code)}`}
                          type="button"
                          onClick={() => setSelectedDate(date)}
                          aria-pressed={selectedDate === date}
                          aria-label={`${member.name}, ${formatFullDate(date)}: ${shiftDescription(code)}. Tag auswählen.`}
                        >{code === '-' ? '·' : code}</button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="roster-disclaimer">Nur eine fiktive, schreibgeschützte Demo-Planung. Schichten werden nicht gespeichert oder veröffentlicht.</p>
      </section>
    </section>
  )
}
