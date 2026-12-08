const DRAFT_KEY = 'ayvo.content.draft'

const apply = (data) => {
  if (!data || typeof data !== 'object') return

  document.querySelectorAll('[data-edit]').forEach((element) => {
    const value = data[element.dataset.edit]
    if (typeof value !== 'string') return

    element.textContent = value

    if (element.hasAttribute('data-edit-mail')) {
      const link = element.closest('a')
      if (link) link.setAttribute('href', `mailto:${value}?subject=Ayvo%20-%20Frage`)
    }
  })

  document.querySelectorAll('[data-edit-html]').forEach((element) => {
    const value = data[element.dataset.editHtml]
    if (typeof value === 'string') element.innerHTML = value
  })
}

const readDraft = () => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const start = async () => {
  const params = new URLSearchParams(window.location.search)
  const preview = params.has('vorschau') || params.has('preview')

  let base = null

  try {
    const response = await fetch('/content.json', { cache: 'no-store' })
    if (response.ok) base = await response.json()
  } catch {
    /* ohne content.json bleibt die Seite wie gebaut */
  }

  const draft = preview ? readDraft() : null
  if (base || draft) apply({ ...(base || {}), ...(draft || {}) })
}

start()
