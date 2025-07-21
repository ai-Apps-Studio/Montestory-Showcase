# Plan de Dezvoltare: Arhitectura Unificată pentru Web și Mobil

Acest document descrie strategia și pașii tehnici pentru a refactoriza platforma Sparky Studio, cu scopul de a partaja codul între aplicația web existentă și viitoarea aplicație mobilă.

## Strategia Centrală: "Construiește o dată, folosește peste tot"

Vom refactoriza componentele React existente pentru a le face agnostice față de platformă (web sau mobil). Aceste componente "pure" vor fi centralizate și apoi asamblate în două "shell"-uri de aplicație:

1.  **Shell Web:** Aplicația web existentă, consolidată.
2.  **Shell Mobil:** O nouă aplicație React Native care va refolosi componentele comune.

---

## Faza 1: Centralizarea și Refactorizarea Componentelor de Bază

**Scop:** Să extragem logica și UI-ul din componentele actuale și să le transformăm în "cărămizi" reutilizabile.

### Pasul 1.1: Crearea unui Director Comun pentru Componente

Vom crea un nou director `src/components/common` unde vom plasa toate componentele care vor fi partajate între aplicația web și cea mobilă. Aceste componente nu trebuie să conțină logică specifică platformei (ex: manipulare directă a DOM-ului).

### Pasul 1.2: Identificarea și Mutarea Componentelor Partajabile

Următoarele componente vor fi mutate în `src/components/common`:

- `AdminPanel.tsx`
- `CreateProject.tsx`
- `Login.tsx`
- `ProjectList.tsx`
- `SignUp.tsx`
- `Studio.tsx`
- `WorkshopEditor.tsx`

### Pasul 1.3: Refactorizarea Componentelor pentru Reutilizare

O componentă reutilizabilă nu ar trebui să-și gestioneze propriul state fetching sau logica de business complexă. În schimb, ar trebui să primească datele și funcțiile de care are nevoie prin `props`.

**Exemplu:** `AdminPanel` va fi modificat pentru a primi `currentEndpoint`, `isLoading`, `onSubmit`, etc., ca proprietăți, în loc să folosească hook-uri interne pentru a obține aceste date.

---

## Faza 2: Asamblarea Aplicației Web "Sparky Studio"

**Scop:** Să folosim "cărămizile" refactorizate pentru a consolida aplicația web.

### Pasul 2.1: Consolidarea `AuthenticatedApp.tsx` ca "Shell" Web

`AuthenticatedApp.tsx` devine containerul principal pentru aplicația web. Acesta va fi responsabil pentru gestionarea stării (state) și a logicii de business, pasând datele necesare componentelor "pure" din `common`.

### Pasul 2.2: Crearea Componentelor "Container"

Pentru fiecare componentă "pură" care necesită logică (cum ar fi `AdminPanel`), vom crea o componentă "container" (ex: `AdminPanelContainer.tsx`) care se ocupă de logica de business (apeluri API, management de state) și pasează datele către componenta de prezentare.

---

## Faza 3: Construirea Fundației pentru Aplicația Mobilă "Create Lite"

**Scop:** Să punem bazele pentru aplicația mobilă, demonstrând reutilizarea codului.

### Pasul 3.1: Inițializarea Proiectului Mobil (React Native)

Vom crea un nou director la rădăcina proiectului, `mobile-app`, care va conține proiectul React Native.

### Pasul 3.2: Refolosirea Componentelor Comune

În interiorul `mobile-app`, vom putea importa direct componentele din `src/components/common`. De exemplu, un ecran `AdminScreen` din aplicația mobilă va importa și va folosi componenta `AdminPanel`, pasându-i logica specifică mobilului printr-un hook local.

---

## Rezumat și Pași Următori

Acest plan stabilește o fundație solidă care:

- **Reduce duplicarea codului:** Componentele de UI și funcționalitățile de bază sunt scrise o singură dată.
- **Accelerează dezvoltarea:** Construirea aplicației mobile va fi exponențial mai rapidă.
- **Asigură consistența:** Atât aplicația web, cât și cea mobilă, vor avea un aspect și un comportament similar.

**Următorul pas recomandat:** Începerea Fazei 1 prin refactorizarea componentei `AdminPanel.tsx` și crearea `AdminPanelContainer.tsx`, conform exemplelor.