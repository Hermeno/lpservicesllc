// The editor of a page: photos, lists and saving.
import { connectPreview } from './preview'

const editor = document.querySelector<HTMLElement>('.editor')!
const form = editor.querySelector('form')!
const button = form.querySelector<HTMLButtonElement>('.save button')!
const preview = editor.querySelector<HTMLElement>('.preview')!

connectPreview(form, preview, editor.dataset.section!)

let unsaved = false

const say = (message: string) => (form.querySelector('[role=status]')!.textContent = message)
const changed = () => form.dispatchEvent(new Event('input'))

/** Gives back the answer of the server, or an error the owner can read. */
async function post(url: string, body: FormData) {
  const response = await fetch(url, { method: 'POST', body }).catch(() => undefined)
  if (response?.ok) return response.text()
  throw new Error(response && response.status < 500 ? await response.text() : 'O servidor não respondeu. Tente de novo.')
}

/** “Salvar” waits while something is on its way to the server. */
async function send(act: () => Promise<void>) {
  button.disabled = true
  try {
    await act()
  } catch (error) {
    unsaved = true
    say((error as Error).message)
  }
  button.disabled = false
}

/* Photos */

function showPhoto(field: Element, photo: string, file: File) {
  field.querySelector<HTMLInputElement>('[type=hidden]')!.value = photo
  field.querySelector('label')!.firstChild!.textContent = 'Trocar a foto'
  const thumbnail = field.closest('details')?.querySelector('summary img')
  for (const image of [field.querySelector('img'), thumbnail]) {
    image?.setAttribute('src', URL.createObjectURL(file))
    image?.removeAttribute('hidden')
  }
}

form.addEventListener('change', ({ target }) => {
  if (!(target instanceof HTMLInputElement) || target.type !== 'file') return
  const files = [...target.files!]
  target.value = ''

  send(async () => {
    for (const [i, file] of files.entries()) {
      say(files.length > 1 ? `Enviando a foto ${i + 1} de ${files.length}…` : 'Enviando a foto…')
      const body = new FormData()
      body.set('photo', file)
      const photo = await post('/admin/photo/', body)
      const field = target.closest('.photo') ?? addItem(target.closest('.list')!).querySelector('.photo')!
      showPhoto(field, photo, file)
      changed()
    }
  })
})

/* Lists */

function addItem(list: HTMLElement) {
  const items = list.querySelector('ol')!
  const item = list.querySelector('template')!.content.firstElementChild!.cloneNode(true) as HTMLElement
  // New photos go first, where the home page finds them.
  items.insertBefore(item, 'newestFirst' in list.dataset ? items.firstChild : null)
  item.querySelector('details')!.open = true
  return item
}

form.addEventListener('click', ({ target }) => {
  const { action } = (target as HTMLElement).dataset
  const item = (target as HTMLElement).closest('li')
  if (action === 'add') addItem((target as HTMLElement).closest<HTMLElement>('.list')!)
  else if (action === 'up') item?.previousElementSibling?.before(item)
  else if (action === 'down') item?.nextElementSibling?.after(item)
  else if (action === 'remove') item?.remove()
  else return
  // Moving an item drops the focus, and the next press of the key would go nowhere.
  if (action !== 'add') (target as HTMLElement).focus()
  changed()
})

let dragged: HTMLElement | null = null

form.addEventListener('dragstart', ({ target }) => {
  dragged = (target as HTMLElement).closest('li')
})

form.addEventListener('dragover', (event) => {
  const over = (event.target as HTMLElement).closest('li')
  if (!dragged || over?.parentElement !== dragged.parentElement) return
  event.preventDefault()
  if (over === dragged) return
  const isBelow = dragged.compareDocumentPosition(over!) & Node.DOCUMENT_POSITION_FOLLOWING
  over![isBelow ? 'after' : 'before'](dragged)
})

form.addEventListener('dragend', () => {
  dragged = null
  changed()
})

// The closed row of an item shows its first field.
form.addEventListener('input', ({ target }) => {
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return
  const title = target.closest('details')?.querySelector<HTMLElement>('[data-title]')
  if (title?.dataset.title !== target.name) return
  title.textContent = target instanceof HTMLSelectElement ? target.selectedOptions[0].text : target.value || 'Novo'
})

/* Saving */

form.addEventListener('input', () => {
  unsaved = true
  say('Você ainda não salvou.')
})

// The browser can only point at a missing field when the item around it is open.
form.addEventListener('invalid', ({ target }) => (target as Element).closest('details')?.setAttribute('open', ''), true)

form.addEventListener('submit', (event) => {
  event.preventDefault()
  send(async () => {
    say('Salvando…')
    // Before the answer comes, because what is written meanwhile is not in it.
    unsaved = false
    await post(location.href, new FormData(form))
    if (!unsaved) say('Pronto, o site já mudou.')
  })
})

window.addEventListener('beforeunload', (event) => {
  if (unsaved) event.preventDefault()
})

/* On a phone the site opens over the form */

form.querySelector('[data-open]')!.addEventListener('click', () => preview.setAttribute('data-open', ''))
preview.querySelector('[data-close]')!.addEventListener('click', () => preview.removeAttribute('data-open'))
