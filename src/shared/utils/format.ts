const locale = 'es-AR'

export const formatDateTime = (value: string) => new Date(value).toLocaleString(locale)

/** Fecha y hora de la historia clínica: siempre en horario de Argentina y en formato de 24 horas. */
export const formatClinicalDateTime = (value: string) =>
  new Date(value).toLocaleString(locale, { timeZone: 'America/Argentina/Buenos_Aires', hour12: false })

export const formatLongDate = (date: Date) =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date)

export const fullName = (person: { givenName: string; familyName: string }) =>
  `${person.givenName} ${person.familyName}`
