const DRAFT_KEY = 'ayvo.content.draft'

const GROUPS = [
  {
    id: 'kopf',
    title: 'Kopfbereich',
    hint: 'Die erste Bildschirmseite.',
    fields: [
      { key: 'hero.tagLive', label: 'Tag links (oben)', type: 'text' },
      { key: 'hero.tagRight', label: 'Tag rechts (oben)', type: 'text' },
      { key: 'hero.kicker', label: 'Zeile über dem Titel', type: 'text' },
      { key: 'hero.title', label: 'Titel', type: 'html' },
      { key: 'hero.lead', label: 'Einleitung', type: 'area' },
      { key: 'hero.ctaPrimary', label: 'Button 1', type: 'text' },
      { key: 'hero.ctaSecondary', label: 'Button 2', type: 'text' },
    ],
  },
  {
    id: 'zahlen',
    title: 'Zahlen',
    hint: 'Werte unter dem Titel und im Demo-Panel.',
    fields: [
      { key: 'stats.devices', label: 'Geräte', type: 'text' },
      { key: 'stats.rooms', label: 'Räume', type: 'text' },
      { key: 'stats.latency', label: 'Latenz', type: 'html' },
      { key: 'panel.footDevices', label: 'Panel: Geräte', type: 'text' },
      { key: 'panel.footRooms', label: 'Panel: Räume', type: 'text' },
      { key: 'panel.footCloud', label: 'Panel: Cloud', type: 'text' },
    ],
  },
  {
    id: 'funktionen',
    title: 'Funktionen',
    fields: [
      { key: 'funktionen.title', label: 'Überschrift', type: 'text' },
      { key: 'funktionen.intro', label: 'Einleitung', type: 'area' },
    ],
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    fields: [
      { key: 'dashboard.title', label: 'Überschrift', type: 'text' },
      { key: 'dashboard.intro', label: 'Einleitung', type: 'area' },
    ],
  },
  {
    id: 'integrationen',
    title: 'Integrationen',
    fields: [
      { key: 'integrationen.title', label: 'Überschrift', type: 'text' },
      { key: 'integrationen.intro', label: 'Einleitung', type: 'area' },
    ],
  },
  {
    id: 'lokal',
    title: 'Lokal',
    fields: [
      { key: 'lokal.title', label: 'Überschrift', type: 'html' },
      { key: 'lokal.lead', label: 'Einleitung', type: 'area' },
      { key: 'lokal.text', label: 'Fließtext', type: 'area' },
    ],
  },
  {
    id: 'setup',
    title: 'Einrichtung',
    fields: [
      { key: 'setup.title', label: 'Überschrift', type: 'text' },
      { key: 'setup.intro', label: 'Einleitung', type: 'area' },
    ],
  },
  {
    id: 'leitsatz',
    title: 'Leitsatz',
    fields: [
      { key: 'stance.quote', label: 'Zitat', type: 'html' },
      { key: 'stance.source', label: 'Quellenzeile', type: 'text' },
    ],
  },
  {
    id: 'kontakt',
    title: 'Kontakt',
    fields: [
      { key: 'kontakt.title', label: 'Überschrift', type: 'html' },
      { key: 'contact.email', label: 'E-Mail-Adresse', type: 'text' },
      { key: 'contact.basis', label: 'Feld „Basis“', type: 'text' },
      { key: 'contact.betrieb', label: 'Feld „Betrieb“', type: 'text' },
      { key: 'contact.antwort', label: 'Feld „Antwort“', type: 'text' },
      { key: 'contact.note', label: 'Hinweis darunter', type: 'area' },
    ],
  },
  {
    id: 'fuss',
    title: 'Fußzeile',
    fields: [
      { key: 'footer.brand', label: 'Markenzeile', type: 'html' },
      { key: 'footer.note', label: 'Kolophon-Zeile', type: 'text' },
      { key: 'footer.city', label: 'Ort', type: 'text' },
      { key: 'footer.legal', label: 'Rechtshinweis', type: 'text' },
    ],
  },
]

const navEl = document.getElementById('nav')
const formEl = document.getElementById('form')
const previewEl = document.getElementById('preview')
const statusEl = document.getElementById('status')
const dirtyEl = document.getElementById('dirty')
const exportButton = document.getElementById('export')
const importButton = document.getElementById('import')
const resetButton = document.getElementById('reset')
const reloadButton = document.getElementById('preview-reload')
const fileInput = document.getElementById('file')

let defaults = {}
let values = {}
let previewTimer = 0

const changedKeys = () => Object.keys(values).filter((key) => values[key] !== defaults[key])

const paintStatus = () => {
  const count = changedKeys().length
  dirtyEl.textContent = count === 0 ? 'Standard' : `${count} geändert`
  dirtyEl.classList.toggle('is-dirty', count > 0)
}

const storeDraft = () => {
  const changes = {}

  changedKeys().forEach((key) => {
    changes[key] = values[key]
  })

  try {
    if (Object.keys(changes).length === 0) localStorage.removeItem(DRAFT_KEY)
    else localStorage.setItem(DRAFT_KEY, JSON.stringify(changes))
  } catch {
    statusEl.textContent = 'Speicher voll oder blockiert'
    return
  }

  statusEl.textContent = 'lokal gespeichert'
}

const reloadPreview = () => {
  previewEl.src = `/?vorschau=1&t=${Date.now()}`
}

const schedulePreview = () => {
  clearTimeout(previewTimer)
  previewTimer = window.setTimeout(reloadPreview, 650)
}

const render = () => {
  navEl.innerHTML = ''
  formEl.innerHTML = ''

  GROUPS.forEach((group, index) => {
    const link = document.createElement('a')
    link.href = `#grp-${group.id}`
    link.textContent = `${String(index + 1).padStart(2, '0')}  ${group.title}`
    navEl.append(link)

    const section = document.createElement('section')
    section.className = 'grp'
    section.id = `grp-${group.id}`

    const head = document.createElement('header')
    head.className = 'grp-head'

    const title = document.createElement('h2')
    title.textContent = group.title
    head.append(title)

    if (group.hint) {
      const hint = document.createElement('p')
      hint.textContent = group.hint
      head.append(hint)
    }

    section.append(head)

    group.fields.forEach((field) => {
      const row = document.createElement('label')
      row.className = 'field'

      const label = document.createElement('span')
      label.className = 'field-label'
      label.textContent = field.label

      const input =
        field.type === 'text' ? document.createElement('input') : document.createElement('textarea')

      input.value = values[field.key] ?? ''
      input.dataset.key = field.key
      input.spellcheck = false

      if (field.type === 'area') input.rows = 3

      if (field.type === 'html') {
        input.rows = 3
        input.classList.add('is-html')
      }

      input.addEventListener('input', () => {
        values[field.key] = input.value
        storeDraft()
        paintStatus()
        schedulePreview()
      })

      row.append(label, input)

      if (field.type === 'html') {
        const hint = document.createElement('span')
        hint.className = 'field-hint'
        hint.innerHTML = 'HTML: <code>&lt;br /&gt;</code> Zeilenumbruch, <code>&lt;em&gt;…&lt;/em&gt;</code> kursiv.'
        row.append(hint)
      }

      section.append(row)
    })

    formEl.append(section)
  })
}

const download = () => {
  const data = JSON.stringify(values, null, 2) + '\n'
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'content.json'
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  statusEl.textContent = 'content.json heruntergeladen'
}

exportButton.addEventListener('click', download)

importButton.addEventListener('click', () => fileInput.click())

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]
  if (!file) return

  try {
    const parsed = JSON.parse(await file.text())
    if (!parsed || typeof parsed !== 'object') throw new Error('kein Objekt')

    values = { ...defaults, ...parsed }
    storeDraft()
    render()
    paintStatus()
    reloadPreview()
    statusEl.textContent = `${file.name} geladen`
  } catch {
    statusEl.textContent = 'Datei konnte nicht gelesen werden'
  }

  fileInput.value = ''
})

resetButton.addEventListener('click', () => {
  const count = changedKeys().length
  if (count > 0 && !window.confirm(`${count} Änderung(en) verwerfen und alles auf den Stand der Seite zurücksetzen?`)) {
    return
  }

  values = { ...defaults }

  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    /* egal */
  }

  render()
  paintStatus()
  reloadPreview()
  statusEl.textContent = 'auf Standard zurückgesetzt'
})

reloadButton.addEventListener('click', reloadPreview)

const boot = async () => {
  try {
    const response = await fetch('/content.json', { cache: 'no-store' })
    if (!response.ok) throw new Error(String(response.status))
    defaults = await response.json()
  } catch {
    defaults = {}
    statusEl.textContent = 'content.json nicht gefunden'
  }

  let draft = {}

  try {
    draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}') || {}
  } catch {
    draft = {}
  }

  values = { ...defaults, ...draft }
  render()
  paintStatus()
  reloadPreview()
}

boot()
