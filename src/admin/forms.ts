import type { Content, Section } from '../data/content'

export interface Field {
  label: string
  type?: 'text' | 'textarea' | 'tel' | 'email' | 'url' | 'state' | 'photo' | 'range' | 'service' | 'category' | 'slug'
  max?: number
  hint?: string
  optional?: true
}

type Fields<Values> = { [Name in keyof Values]: Field }

export interface List<Item = Record<string, string>> {
  fields: Fields<Item>
  /** The button that adds an item. A list without it always keeps the same items. */
  add?: string
  max?: number
}

type Group<Values> = { title: string; hint?: string; fields: Fields<Omit<Values, 'items'>> } & (Values extends {
  items: (infer Item)[]
}
  ? { items: List<Item> }
  : { items?: never })

interface Form<Groups> {
  name: string
  /** The page of the site where the changes show. */
  path: string
  groups: { [Name in keyof Groups]: Group<Groups[Name]> }
}

const photo: Field = { label: 'Foto', type: 'photo' }
const alt: Field = { label: 'O que aparece na foto', type: 'textarea', max: 150, hint: 'Para o Google e para quem não enxerga.' }

const hero = {
  photo,
  alt,
  eyebrow: { label: 'Linha pequena', max: 40 },
  title: { label: 'Título', max: 60 },
} satisfies Record<string, Field>

const story = {
  title: 'Bloco com foto',
  fields: {
    photo,
    alt,
    heading: { label: 'Título', max: 40 },
    statement: { label: 'Frase em destaque', type: 'textarea', max: 160 },
    text: { label: 'Texto', type: 'textarea', max: 900 },
  },
} satisfies Group<Content['about']['story']>

const google = {
  title: 'No Google',
  hint: 'O que aparece quando alguém encontra esta página na busca.',
  fields: {
    title: { label: 'Título', max: 60 },
    description: { label: 'Descrição', type: 'textarea', max: 170 },
  },
} satisfies Group<Content['about']['google']>

/** Everything the owner can change. TypeScript checks it against the texts of the site, so nothing is left without a field. */
export const forms: { [S in Section]: Form<Content[S]> } = {
  home: {
    name: 'Início',
    path: '/',
    groups: {
      hero: { title: 'Topo da página', fields: { ...hero, lead: { label: 'Texto', type: 'textarea', max: 300 } } },
      spots: {
        title: 'Pontos amarelos sobre a foto',
        hint: 'Aparecem em telas grandes. Se trocar a foto, acerte o lugar de cada um.',
        fields: {},
        items: {
          add: 'Adicionar ponto',
          max: 6,
          fields: {
            label: { label: 'Nome', max: 30 },
            service: { label: 'Leva para o serviço', type: 'service' },
            x: { label: 'Mais para a esquerda ou para a direita', type: 'range' },
            y: { label: 'Mais para cima ou para baixo', type: 'range' },
          },
        },
      },
      cards: {
        title: 'Três serviços em destaque',
        fields: {},
        items: {
          fields: {
            service: { label: 'Serviço', type: 'service' },
            text: { label: 'Texto', type: 'textarea', max: 90 },
          },
        },
      },
      story,
      services: { title: 'Lista de serviços', fields: { text: { label: 'Texto ao lado do título', type: 'textarea', max: 120 } } },
      google,
    },
  },
  about: {
    name: 'Sobre',
    path: '/about/',
    groups: {
      hero: { title: 'Topo da página', fields: hero },
      story,
      steps: {
        title: 'Etapas do trabalho',
        fields: { heading: { label: 'Título', max: 40 } },
        items: {
          add: 'Adicionar etapa',
          max: 8,
          fields: { name: { label: 'Nome', max: 40 }, text: { label: 'Texto', type: 'textarea', max: 250 } },
        },
      },
      invite: {
        title: 'Convite no fim da página',
        hint: 'Aparece também em Serviços e Galeria.',
        fields: { text: { label: 'Frase', max: 80 } },
      },
      google,
    },
  },
  services: {
    name: 'Serviços',
    path: '/services/',
    groups: {
      hero: { title: 'Topo da página', fields: hero },
      list: {
        title: 'Serviços',
        hint: 'Aparecem também no menu, na página inicial, no rodapé e no formulário.',
        fields: {},
        items: {
          add: 'Adicionar serviço',
          max: 11,
          fields: {
            name: { label: 'Nome', max: 40 },
            scope: { label: 'Resumo', max: 40, hint: 'Aparece na página inicial.' },
            description: { label: 'Texto', type: 'textarea', max: 500 },
            includes: { label: 'O que inclui', type: 'textarea', max: 400, hint: 'Um item por linha.' },
            photo,
            alt,
            slug: { label: 'Endereço', type: 'slug' },
          },
        },
      },
      google,
    },
  },
  gallery: {
    name: 'Galeria',
    path: '/gallery/',
    groups: {
      hero: { title: 'Topo da página', fields: hero },
      photos: {
        title: 'Fotos',
        hint: 'As seis primeiras aparecem na página inicial. Para mudar a ordem, arraste ou use Subir e Descer.',
        fields: {},
        items: {
          add: 'Adicionar fotos',
          max: 200,
          fields: {
            photo,
            caption: { label: 'Legenda', max: 60, optional: true },
            category: { label: 'Tipo de trabalho', type: 'category', max: 30, optional: true },
            alt: { ...alt, optional: true },
          },
        },
      },
      google,
    },
  },
  contact: {
    name: 'Orçamento',
    path: '/contact/',
    groups: {
      hero: { title: 'Topo da página', fields: hero },
      estimate: {
        title: 'Ao lado do formulário',
        hint: 'Aparece também na página inicial.',
        fields: { heading: { label: 'Título', max: 40 }, text: { label: 'Texto', type: 'textarea', max: 200 } },
      },
      questions: {
        title: 'Perguntas comuns',
        fields: { heading: { label: 'Título', max: 40 } },
        items: {
          add: 'Adicionar pergunta',
          max: 20,
          fields: { question: { label: 'Pergunta', max: 120 }, answer: { label: 'Resposta', type: 'textarea', max: 800 } },
        },
      },
      google,
    },
  },
  business: {
    name: 'Contatos',
    path: '/contact/',
    groups: {
      contacts: {
        title: 'Contatos',
        hint: 'Mudam no site inteiro de uma vez.',
        fields: {
          phone: { label: 'Telefone', type: 'tel' },
          email: { label: 'E-mail', type: 'email', max: 120, optional: true },
          city: { label: 'Cidade', max: 60, optional: true, hint: 'Ajuda o Google a mostrar a empresa na região certa.' },
          state: { label: 'Estado', type: 'state', max: 2, optional: true, hint: 'Duas letras, como CT ou FL.' },
          facebook: { label: 'Link do Facebook', type: 'url', max: 200, optional: true },
          instagram: { label: 'Link do Instagram', type: 'url', max: 200, optional: true },
        },
      },
      link: {
        title: 'Foto do link',
        hint: 'Aparece quando alguém manda o site pelo WhatsApp ou Facebook.',
        fields: { photo },
      },
    },
  },
}

export const isSection = (name = ''): name is Section => Object.hasOwn(forms, name)

export interface AnyGroup {
  title: string
  hint?: string
  fields: Record<string, Field>
  items?: List
}

/** The groups of a page as plain entries, for the code that treats every page the same way. */
export const groupsOf = (section: Section) => Object.entries(forms[section].groups) as [string, AnyGroup][]
