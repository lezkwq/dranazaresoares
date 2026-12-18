# Clínica Dra. Nazaré Soares

Prévia institucional estática em Astro e TypeScript. A página inicial e `/privacidade` são geradas em HTML. O formulário prepara o texto no navegador e abre o WhatsApp sob ação do visitante.

## Desenvolvimento

Use Node.js 24 e npm. O Playwright utiliza o Google Chrome instalado e o WebKit que pode ser obtido com `npx playwright install webkit`.

```sh
npm ci
npm run dev
npm run lint
npm run check
npm run build
npm test
npm run preview
```

`npm run preview` serve `dist/` em `http://127.0.0.1:4173`. `npm test` sobe esse servidor automaticamente e intercepta a navegação do formulário para o WhatsApp. `SITE_BASE_URL` pode apontar os testes para uma prévia web.

## Prévia na Vercel

`vercel.json` configura as rotas estáticas e o cabeçalho `X-Robots-Tag`. O HTML também declara `noindex, nofollow`. A origem canônica e os contatos ficam em `src/data/clinic.ts`. Para a divulgação definitiva, confirme a identificação profissional e decida explicitamente pela remoção do `noindex` no layout e nos cabeçalhos. Só então configure o sitemap para a origem final.

## Ativos

As fotos e o símbolo foram fornecidos para a prévia. A clínica disponibilizou as fotos dos ambientes e da fachada via Google Maps. A foto do espaço de apoio é de Charles Granhen. Os pictogramas de serviços e visita são ilustrações próprias em PNG. A fonte PT Sans usa a licença incluída em `licenses/PT-Sans.txt`. [Origem do ícone do WhatsApp](https://commons.wikimedia.org/wiki/File:WhatsApp_Logo_green.svg).

Os depoimentos ficam em `src/data/reviews.ts`. Para substituir as iniciais por uma foto, coloque o arquivo em `public/images/depoimentos/` e preencha o campo `photo` do autor com o caminho público, como `/images/depoimentos/mery.jpg`.
