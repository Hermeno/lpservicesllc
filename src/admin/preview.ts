// The site beside the form: it shows what is being written, and a click on a text or photo leads to its field.

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

const PARTS = 'img, h1, h2, h3, p, dt, dd, li, summary, a, span'

const STYLE = `<style>
  * { cursor: default }
  form { pointer-events: none }
  [data-over] { outline: 1px solid #ffbd00; outline-offset: 6px }
  [data-over], [data-over] * { cursor: pointer }
  [data-editing] { outline: 3px solid #ffbd00; outline-offset: 6px }
</style>`

export function connectPreview(form: HTMLFormElement, preview: HTMLElement, section: string) {
  const frame = preview.querySelector('iframe')!
  let page: Document
  let editing: Element | null = null
  let turn = 0
  let timer = 0

  /** The field with the text or photo of this part of the page. */
  function fieldOf(part?: Element | null) {
    const value = part?.tagName === 'IMG' ? folderOf((part as HTMLImageElement).src) : part?.textContent?.trim()
    const control = value && [...form.querySelectorAll<Control>('input, textarea, select')].find((control) => control.value === value || control.value.split('\n').includes(value))
    return control ? control.closest('.field') : null
  }

  function showEditing() {
    page.querySelector('[data-editing]')?.removeAttribute('data-editing')
    const part = editing && [...page.querySelectorAll(PARTS)].find((part) => fieldOf(part) === editing)
    part?.closest('details')?.setAttribute('open', '')
    part?.setAttribute('data-editing', '')
    return part
  }

  async function refresh() {
    const current = ++turn
    const response = await fetch(`/admin/preview/?section=${section}`, { method: 'POST', body: new FormData(form) })
    if (!response.ok || current !== turn) return
    const fresh = new DOMParser().parseFromString(await response.text(), 'text/html')
    update(page.body, fresh.body)
    showEditing()
  }

  frame.addEventListener('load', () => {
    page = frame.contentDocument!
    page.head.insertAdjacentHTML('beforeend', STYLE)

    page.addEventListener('mouseover', ({ target }) => {
      const part = (target as Element).closest(PARTS)
      page.querySelector('[data-over]')?.removeAttribute('data-over')
      if (fieldOf(part)) part!.setAttribute('data-over', '')
    })

    page.addEventListener(
      'click',
      (event) => {
        event.preventDefault()
        event.stopPropagation()
        const part = event.target as Element
        // Texts cover most of the photo at the top, so a click beside them means the photo.
        const field = fieldOf(part.closest(PARTS)) ?? fieldOf(part.closest('section, article, li')?.querySelector('img'))
        if (!field) return
        preview.removeAttribute('data-open')
        field.closest('details')?.setAttribute('open', '')
        field.scrollIntoView({ block: 'center' })
        field.querySelector<HTMLElement>('.input, [type=file]')?.focus({ preventScroll: true })
      },
      true,
    )
  })
  frame.src = frame.dataset.path!

  form.addEventListener('focusin', ({ target }) => {
    editing = (target as Element).closest('.field')
    if (page) showEditing()?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })

  form.addEventListener('input', () => {
    clearTimeout(timer)
    timer = window.setTimeout(refresh, 250)
  })

  new ResizeObserver(([{ contentRect }]) => {
    preview.style.setProperty('--scale', String(contentRect.width / 1440))
  }).observe(frame.parentElement!)
}

/** `/uploads/1a2b-1600x1200/480.webp` → `/uploads/1a2b-1600x1200` */
const folderOf = (src: string) => new URL(src).pathname.replace(/\/[^/]*$/, '')

/** Replaces only what changed, so the photos do not blink on every key. */
function update(old: ChildNode, fresh: ChildNode) {
  if (old.isEqualNode(fresh)) return
  const children = [...fresh.childNodes]
  if (!children.length || children.length !== old.childNodes.length || !old.cloneNode().isEqualNode(fresh.cloneNode())) {
    old.replaceWith(fresh)
    return
  }
  ;[...old.childNodes].forEach((child, i) => update(child, children[i]))
}
