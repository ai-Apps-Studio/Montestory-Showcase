# Pachetul "Sparky Studio" (@/studio)

Acest pachet conține codul sursă pentru **Sparky Studio** (`studio.montessori-workshops.org`), platforma web premium destinată creatorilor de conținut. Acesta reprezintă Nivelul 2 al arhitecturii ecosistemului V40.

Spre deosebire de `sparkles-pwa`, care este o aplicație "lite", "Studio" este o aplicație complexă, cu fluxuri de autentificare, management de stare global, rutare protejată și unelte avansate de creație.

## Scop și Funcționalități Cheie

- **Hub de Creație**: Panoul central pentru managementul proiectelor.
- **Gemini Canvas**: Interfața avansată de editare care combină un panou de chat cu o pânză vizuală.
- **Module de Creație**: Unelte specializate precum "Ilustrator de Cărți" și "Analizator Video".
- **Marketplace**: Integrarea pentru publicarea și vânzarea creațiilor.

## Structura Directorului

Pachetul este organizat pentru a separa clar responsabilitățile:

### `📁 components/`
Conține componente React specifice pentru "Studio", cum ar fi `AppRouter.tsx`, `AdminRouteGuard.tsx`, și layout-uri complexe.

### `📁 contexts/`
Conține provideri de context specifici pentru "Studio" (ex: `AppContext.tsx`), care gestionează starea globală a aplicației.

### `📁 pages/`
Conține componentele de nivel superior care reprezintă paginile aplicației (ex: `Hub.tsx`, `Editor.tsx`, `LoginPage.tsx`).

## Dependențe

Acest pachet depinde în mare măsură de pachetul `@/shared` pentru a accesa hook-uri comune (`useAuth`), servicii (`firebase`), tipuri și stiluri de bază.