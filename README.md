# Luciano Painting Services LLC

Site da Luciano Painting Services LLC, empresa de pintura nos Estados Unidos.

Feito em [Astro](https://astro.build): cada parte do desenho é um componente em `src/components/`, e o resultado é HTML puro, rápido de abrir e fácil de o Google ler.

## Rodar no computador

Precisa do Node 24.

```sh
npm install
npm run dev     # abre em http://localhost:4321
npm run build   # gera o site final em dist/
```

## Onde mudar cada coisa

| O quê | Onde |
| --- | --- |
| Telefone, e-mail e redes sociais | `src/data/site.ts` |
| Textos de cada página | `src/pages/` |
| Etapas do trabalho e perguntas comuns | `src/components/Steps.astro` e `Questions.astro` |
| Serviços: nomes, textos e fotos | `src/data/services.ts` |
| Galeria: fotos, legendas e seções | `src/data/gallery.ts` |
| Ficheiros das fotos | `src/assets/photos/` |
| Cores | `src/styles/global.css` |
| Endereço do site (domínio) | `astro.config.mjs` |

O telefone e o e-mail só se escrevem uma vez: o cabeçalho, o rodapé, o formulário e os dados para o Google leem o mesmo ficheiro.

## Ainda provisório

- **Contatos:** o telefone, o e-mail e os links das redes são de exemplo.
- **Fotos:** são da Pexels, com uso comercial livre, até chegarem as dos trabalhos da empresa.
- **Formulário:** abre o e-mail do visitante com o pedido já escrito. Passa a funcionar para valer assim que o e-mail em `site.ts` for o verdadeiro.

## Publicação

Fica na Render como site estático: `npm ci && npm run build`, pasta `dist`. Depois de cada push é preciso usar o *Manual Deploy*, porque o deploy automático não está a disparar.
