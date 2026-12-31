# Luciano Painting Services LLC

Site da Luciano Painting Services LLC, empresa de pintura nos Estados Unidos, com um painel em `/admin` onde o dono troca textos, fotos e contatos sem mexer no código.

Feito em [Astro](https://astro.build): cada parte do desenho é um componente, e as páginas saem prontas do servidor em HTML, rápidas de abrir e fáceis de o Google ler.

## Rodar no computador

Precisa do Node 24.

```sh
npm install
npm run users maria joao   # cria uma senha para cada nome e a linha ADMIN_USERS
npm run dev                # site em http://localhost:4321, painel em http://localhost:4321/admin/
npm test                   # monta o site e o usa como visitante e como dono
```

A linha `ADMIN_USERS=…` vai para um arquivo `.env` na raiz. As senhas não ficam guardadas em lugar nenhum: anote.

## Onde está cada coisa

| O quê | Onde |
| --- | --- |
| Textos e fotos com que o site começa | `src/data/original/` |
| O que mudou no painel, as fotos enviadas e os pedidos | `data/site.db` (fora do Git) |
| Campos do painel | `src/admin/forms.ts` |
| Páginas do site e do painel | `src/pages/` e `src/pages/admin/` |
| Partes de cada página | `src/components/` |
| Cores e estilos comuns | `src/styles/global.css` |
| Nome da empresa | `src/data/site.ts` |
| Endereço do site (domínio) | `astro.config.mjs` |

Um texto novo que o dono possa mudar precisa de duas linhas: o texto em `src/data/original/` e o campo em `src/admin/forms.ts`. O TypeScript acusa se faltar uma delas.

## Usuários do painel

Cada pessoa entra com o seu usuário e troca a própria senha no painel. Quem entra está em `ADMIN_USERS`, no servidor: `maria=…,joao=…`.

- **Senha perdida:** `npm run users maria` cria outra. Troque só o `maria=…` pelo novo, e a senha antiga deixa de valer.
- **Mais uma pessoa:** crie do mesmo jeito e junte no fim, depois de uma vírgula.
- **Tirar alguém:** apague o nome dessa pessoa.

## Publicação

Fica na Render como servidor: `npm ci && npm run build` para montar, `npm start` para abrir. Depois de cada push é preciso usar o *Manual Deploy*, porque o deploy automático não dispara.

| Variável | Para quê |
| --- | --- |
| `ADMIN_USERS` | Quem entra no painel. Sem ela ninguém entra. |
| `DATA_DIR` | Pasta do disco onde fica o `site.db`, por exemplo `/var/data`. |

**Sem disco, o que o dono mudar se perde.** No plano grátis o servidor desliga quando fica parado e volta com os textos do Git; o painel avisa enquanto for assim.

O site estático `luciano-painting`, também na Render, é a versão anterior ao painel. Não publique de novo nele: o site agora precisa do servidor.

## Ainda provisório

- **Contatos:** o telefone, o e-mail e os links das redes são de exemplo. A cidade e o estado estão vazios, e são eles que ajudam o Google a mostrar a empresa na região certa.
- **Fotos:** são da Pexels, com uso comercial livre, até chegarem as dos trabalhos da empresa.
- **Textos:** a história da empresa e as respostas às perguntas comuns esperam a confirmação do dono.
