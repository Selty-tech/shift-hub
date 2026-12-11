export const rosterTeam = [
  { id: 'erika', name: 'Erika Musterfrau', role: 'Schichtleitung · Demo' },
  { id: 'robin', name: 'Robin Beispiel', role: 'Service · Demo' },
  { id: 'kim', name: 'Kim Sommer', role: 'Küche · Demo' },
  { id: 'alex', name: 'Alex Morgen', role: 'Service · Demo' },
  { id: 'mira', name: 'Mira Winter', role: 'Küche · Demo' },
  { id: 'luca', name: 'Luca Linden', role: 'Service · Demo' },
  { id: 'jana', name: 'Jana Stern', role: 'Service · Demo' },
]

export const rosterShiftTypes = {
  F: { label: 'Frühschicht', time: '07:00–15:30', color: 'early' },
  M: { label: 'Mittelschicht', time: '13:30–22:00', color: 'mid' },
  S: { label: 'Spätschicht', time: '19:30–03:30', color: 'late' },
  MM: { label: 'Manager-Mittel', time: '14:30–23:00', color: 'manager' },
  U: { label: 'Urlaub', time: '', color: 'leave' },
  '-': { label: 'Frei', time: '', color: 'off' },
}

const shiftCycle = ['F', 'M', '-', 'S', 'F', '-', 'M', 'MM', '-', 'U', 'S', '-', 'F', 'M']

export function createMonthlyRoster(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  const daysInMonth = new Date(year, month, 0).getDate()
  const monthOffset = year * 12 + month

  return {
    year,
    month,
    days: Array.from({ length: daysInMonth }, (_, index) => index + 1),
    team: rosterTeam.map((member, memberIndex) => ({
      ...member,
      shifts: Array.from({ length: daysInMonth }, (_, index) => {
        const cycleIndex = (index + monthOffset + memberIndex * 3) % shiftCycle.length
        return shiftCycle[cycleIndex]
      }),
    })),
  }
}
