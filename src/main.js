import './style.css'
import './content.js'

document.documentElement.classList.add('js')

const head = document.querySelector('[data-head]')
const menuButton = document.querySelector('[data-menu]')
const nav = document.getElementById('nav')

if (head && menuButton) {
  const setMenu = (open) => {
    head.classList.toggle('nav-open', open)
    menuButton.setAttribute('aria-expanded', String(open))
  }

  menuButton.addEventListener('click', () => {
    setMenu(!head.classList.contains('nav-open'))
  })

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false))
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false)
  })
}

const progress = document.querySelector('[data-progress]')

const onScroll = () => {
  head?.classList.toggle('is-scrolled', window.scrollY > 20)

  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight
    progress.style.setProperty('--p', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0')
  }
}

onScroll()
window.addEventListener('scroll', onScroll, { passive: true })
window.addEventListener('resize', onScroll)

const revealItems = document.querySelectorAll('[data-reveal]')

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
  )

  revealItems.forEach((item) => observer.observe(item))
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'))
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const bands = [...document.querySelectorAll('[data-parallax]')]
let frame = 0

const updateBands = () => {
  frame = 0

  if (reducedMotion.matches) return

  const viewport = window.innerHeight

  bands.forEach((band) => {
    const rect = band.getBoundingClientRect()

    if (rect.bottom < -100 || rect.top > viewport + 100) return

    const progress = (rect.top + rect.height / 2 - viewport / 2) / (viewport / 2 + rect.height / 2)
    band.style.setProperty('--shift', `${(-42 * progress).toFixed(2)}px`)
  })
}

const requestBandUpdate = () => {
  if (frame) return
  frame = window.requestAnimationFrame(updateBands)
}

window.addEventListener('scroll', requestBandUpdate, { passive: true })
window.addEventListener('resize', requestBandUpdate)
updateBands()

const hero = document.querySelector('.hero')
const mark = document.querySelector('[data-tilt]')

if (hero && mark && window.matchMedia('(hover: hover)').matches && !reducedMotion.matches) {
  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    mark.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`)
    mark.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`)
  })

  hero.addEventListener('pointerleave', () => {
    mark.style.removeProperty('--rx')
    mark.style.removeProperty('--ry')
  })
}

document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = String(new Date().getFullYear())
})

/* ---------- live demo panel ---------- */

const clock = document.querySelector('[data-clock]')

if (clock) {
  const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

  const paintClock = () => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    clock.textContent = `${days[now.getDay()]} · ${hh}:${mm}`
  }

  paintClock()
  window.setInterval(paintClock, 20000)
}

const panel = document.querySelector('[data-panel]')

if (panel) {
  const rooms = [...panel.querySelectorAll('[data-room]')]
  const scenes = [...panel.querySelectorAll('[data-scene]')]
  const status = panel.querySelector('[data-status]')
  const energy = panel.querySelector('[data-energy]')

  const roomOn = {
    wohnzimmer: 72,
    kueche: 46,
    schlafzimmer: 22,
    flur: 34,
  }

  const presets = {
    abend: { wohnzimmer: 72, kueche: 0, schlafzimmer: 0, flur: 34, energy: '4,2 kWh' },
    morgen: { wohnzimmer: 40, kueche: 88, schlafzimmer: 55, flur: 0, energy: '1,1 kWh' },
    kino: { wohnzimmer: 12, kueche: 0, schlafzimmer: 0, flur: 0, energy: '3,4 kWh' },
    weg: { wohnzimmer: 0, kueche: 0, schlafzimmer: 0, flur: 0, energy: '0,3 kWh' },
  }

  const paintRoom = (room, value) => {
    const on = value > 0
    room.style.setProperty('--v', `${value}%`)
    room.classList.toggle('is-on', on)
    room.setAttribute('aria-pressed', String(on))

    const meta = room.querySelector('.room-meta')
    if (meta) {
      meta.textContent = on ? `Licht ${value} % · ${room.dataset.note}` : `Licht aus · ${room.dataset.note}`
    }
  }

  const applyScene = (key) => {
    const preset = presets[key]
    if (!preset) return

    rooms.forEach((room) => paintRoom(room, preset[room.dataset.room] ?? 0))
    scenes.forEach((scene) => scene.classList.toggle('is-active', scene.dataset.scene === key))

    const labels = { abend: 'Abend aktiv', morgen: 'Morgen aktiv', kino: 'Kino aktiv', weg: 'Alles aus' }
    if (status) status.textContent = labels[key] ?? 'Lokal verbunden'
    if (energy) energy.textContent = preset.energy
  }

  scenes.forEach((scene) => {
    scene.addEventListener('click', () => applyScene(scene.dataset.scene))
  })

  rooms.forEach((room) => {
    room.addEventListener('click', () => {
      const current = room.classList.contains('is-on') ? 0 : roomOn[room.dataset.room] ?? 50
      paintRoom(room, current)
      scenes.forEach((scene) => scene.classList.remove('is-active'))
      if (status) status.textContent = current > 0 ? 'Manuell geschaltet' : 'Manuell aus'
    })
  })
}
