# ng-openapi-generate-models

Comparatif de cinq générateurs qui transforment un contrat OpenAPI
(`asserts/OpenAPI.json`, API e-commerce de démo en OpenAPI 3.1) en modèles
TypeScript utilisables dans une app Angular 22.

L'app affiche le même écran cinq fois, une page par générateur :
- une liste de produits filtrable (`GET /products`) ;
- un ajout au panier (`POST /cart/items`) ;
- une liste de commandes (`GET /orders`).

Seul le code des composants change d'une page à l'autre, ce qui permet de
comparer l'usage de chaque générateur.

## Lancer

```bash
npm install
npm run generate   # régénère les 5 clients dans src/app/api/
npm start          # http://localhost:4200
```

L'API déclarée dans le contrat (`api.demo-ecommerce.com`) n'existe pas.
`src/app/mock-api.interceptor.ts` répond donc à sa place avec des données
en mémoire. Pour brancher une vraie API, il suffit de changer `API_URL`
(`src/app/api-url.ts`) et de retirer l'intercepteur de `app.config.ts`.

## Les cinq générateurs

| | [ng-openapi-gen](https://github.com/cyclosproject/ng-openapi-gen) | [openapi-generator](https://openapi-generator.tech/docs/generators/typescript-angular) | [openapi-typescript](https://openapi-ts.dev) | [orval](https://orval.dev/docs/guides/angular) | [@hey-api/openapi-ts](https://heyapi.dev) |
|---|---|---|---|---|---|
| Commande `npm run …` | `generate:ng-openapi-gen` | `generate:openapi-generator` | `generate:openapi-typescript` | `generate:orval` | `generate:hey-api` |
| Config | `ng-openapi-gen.json` | `openapitools.json` | arguments CLI | `orval.config.ts` | `openapi-ts.config.ts` |
| Sortie (`src/app/api/…`) | `ng-openapi-gen/` | `openapi-generator/` | `openapi-typescript/schema.d.ts` | `orval/` | `hey-api/` |
| Ce qui est généré | modèles + 1 fonction par opération + service `Api` | modèles + 1 service par tag | **types seulement** | modèles + `httpResource` par GET + 1 service | modèles + SDK (fonctions) + `httpResource` + `HttpRequest` |
| Lecture (GET) | `api.invoke(productsGet, params)` → Promise | `service.productsGet(…)` → Observable | écrite à la main (`httpResource<T>(url)`) | `getProductsResource(paramsSignal)` **généré** | `getProductsResource(() => ({ query }))` **généré** |
| Écriture (POST) | `api.invoke(cartItemsPost, { body })` | `service.cartItemsPost(item)` | `http.post(url, body)` à la main | `service.postCartItems(item)` → Observable | `postCartItems({ body })` → Promise |
| Paramètres | objet typé (`ProductsGet$Params`) | arguments positionnels | objet typé (via `paths`) | objet typé (`GetProductsParams`) | objet `{ path, query, body }` |
| URL et méthode vérifiées | ✅ | ✅ | ❌ | ✅ | ✅ |
| URL de base | `provideApiConfiguration(url)` | `provideApi(url)` | à la main | `provideEcommerceBaseUrl(url)` (token DI) | `client.setConfig({ baseUrl })` |
| Enums | union | `enum` TS (`stringEnums`) | union | union + const (`OrderStatus.shipped`) | union |
| Prérequis | Node | **Java** ou Docker | Node | Node | Node |
| En plus | — | multi-langages | 0 octet au runtime | mocks (MSW/Faker), Zod + validation des réponses | plugins Zod, TanStack Query, Faker… |
| Maturité (déc. 2026) | 1.1 · ~275 k dl/sem. · peu actif | 7.x · standard multi-langages | 7.x · ~18 M dl/sem. | **8.x** · ~4,3 M dl/sem. · très actif | **0.99 (pré-1.0)** · ~7,7 M dl/sem. · ~500 versions en 2026 |
| Exemple | [page](src/app/demos/ng-openapi-gen.page.ts) | [page](src/app/demos/openapi-generator.page.ts) | [page](src/app/demos/openapi-typescript.page.ts) | [page](src/app/demos/orval.page.ts) | [page](src/app/demos/hey-api.page.ts) |

Les cinq s'appuient sur l'`HttpClient` d'Angular. Les intercepteurs (token,
gestion d'erreurs, mock) s'appliquent donc à tous de la même façon.

## Recommandation

- **orval est le meilleur compromis sur le long terme.**
  - Il fournit des modèles et des routes typés, avec des `httpResource`
    générés pour les lectures et de vrais services Angular pour les
    écritures.
  - L'URL de base est injectée proprement par DI.
  - Il est très utilisé, activement maintenu et stable (8.x).
  - En option, il génère des mocks (qui remplaceraient
    `mock-api.interceptor.ts`) et valide les réponses avec Zod.
- **ng-openapi-gen est le plus simple et le plus lisible** : un générateur
  Angular qui fait juste ce qu'il faut. Son point faible est d'être peu
  maintenu, à compenser en fixant sa version et en commitant le code
  généré.
- **@hey-api/openapi-ts est très complet**, avec des plugins pour tout.
  Mais il est encore en 0.x et sort des versions à un rythme effréné : il
  faut s'attendre à des changements cassants et suivre ses mises à jour de
  près.
- **openapi-typescript** convient si l'on ne veut que des types.
- **openapi-generator** convient si d'autres langages consomment le même
  contrat.

## Remarques sur le contrat

Le contrat n'a ni `operationId` ni `tags`. Le code généré prend donc des
noms dérivés du chemin (`productsGet`, `getProductsById`…), et chaque
générateur regroupe tout dans un seul service :
- `Api` pour ng-openapi-gen ;
- `DefaultService` pour openapi-generator ;
- `ECommerceAPIService` pour orval.

Ajouter des `operationId` (par ex. `listProducts`) et des `tags` (par ex.
`products`, `cart`) dans le contrat donne directement des noms et des
services plus propres.

`POST /auth/login` ne décrit pas son corps de réponse (pas de schéma pour le
token). Aucun générateur ne peut donc typer le token renvoyé.

## Notes techniques

- **openapi-typescript et TypeScript 6** : la version 7 attend TypeScript 5
  en *peer dependency*, alors qu'Angular 22 impose TypeScript 6. Un
  `overrides` dans `package.json` lève le conflit, sans impact puisque
  l'outil ne sert qu'en CLI.
- **openapi-generator sous WSL** : avec Docker Desktop, si
  `npm run generate:openapi-generator` échoue sur
  `docker-credential-desktop.exe: exec format error`, lancer avec une
  config Docker vide :
  `DOCKER_CONFIG=$(mktemp -d) npm run generate:openapi-generator`.
- **hey-api, chemin d'entrée** : dans `openapi-ts.config.ts`, le chemin doit
  commencer par `./`. Sinon, `asserts/OpenAPI.json` est pris pour un
  raccourci vers leur registre en ligne (`organisation/projet`) et la
  génération échoue.
- **hey-api, query string** : hey-api la sérialise directement dans l'URL
  au lieu de passer par les `HttpParams` d'Angular. Un intercepteur qui lit
  `req.params` ne voit donc rien : c'est pourquoi le mock lit
  `req.urlWithParams`.
- **hey-api, imports** : `provideHeyApiClient` n'est pas réexporté par
  `client/index.ts`. Il faut l'importer depuis `client/client.gen.ts`.
