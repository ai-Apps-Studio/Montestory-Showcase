# Propunere UI Detaliată: Modulul "Character Studio"

**Obiectiv:** Definirea unei interfețe intuitive și puternice care ghidează utilizatorul prin procesul de creare, rafinare iterativă și salvare a personajelor reutilizabile ("Character Cards").

---

## 1. Ecranul Principal: Galeria de Personaje (Character Library)

Acesta este punctul central de unde utilizatorul își gestionează toate personajele create.

**Layout:**
*   Un grid elegant și vizual, care afișează toate "Character Cards" salvate.
*   Fiecare card din galerie conține:
    *   Imaginea de referință a personajului.
    *   Numele personajului.
    *   Butoane de acțiune la hover: "Editează" și "Șterge".
*   Un buton principal, proeminent: **[ ✨ Creează un Personaj Nou ]**.

**Concept Vizual:**
```
+-------------------------------------------------------------------+
| My Character Library                                              |
+-------------------------------------------------------------------+
| +-----------------+  +-----------------+  +-----------------+       |
| | [ ✨ Creează   ]  | | [Imaginea lui ]  | | [Imaginea lui ]  |       |
| | [ Personaj Nou ]  | | [   Leo       ]  | | [   Zoe       ]  |       |
| +-----------------+  | +---------------+  | +---------------+  | ...   |
|                      | | Leo, Leul Curajos| | Zoe, Zâna Pădurii|       |
|                      | +-----------------+  +-----------------+       |
+-------------------------------------------------------------------+
```

---

## 2. Fluxul de Creație: Un Wizard în 3 Pași

La click pe "Creează un Personaj Nou", utilizatorul intră într-un flux de lucru ghidat, prezentat ca un wizard full-screen sau într-un modal mare.

### Pasul 1: Sursa de Inspirație

Utilizatorul alege cum să înceapă crearea personajului.

**Layout:**
*   Un ecran curat, cu două opțiuni clare, prezentate ca niște carduri mari, interactive.
*   **Opțiunea A: "Încarcă o Fotografie"**
    *   **Text explicativ:** "Transformă o fotografie (a copilului tău, a unui desen, a animalului de companie) într-un personaj de poveste."
    *   **Acțiune:** Un câmp de upload de fișiere.
*   **Opțiunea B: "Descrie un Personaj"**
    *   **Text explicativ:** "Dă viață imaginației tale. Descrie personajul pe care ți-l dorești."
    *   **Acțiune:** O zonă de text (`textarea`).
*   Un câmp de text comun pentru **"Numele Personajului"**.
*   Un buton **[ Continuă ]** care devine activ după ce se completează informația necesară.

**Concept Vizual:**
```
+-------------------------------------------------------------------+
| Pasul 1: Cum prinde viață eroul tău?                              |
+-------------------------------------------------------------------+
|                                                                   |
|   +--------------------------+   +-----------------------------+  |
|   |   ⬆️ Încarcă o Fotografie  |   |   ✍️ Descrie un Personaj     |  |
|   |   (Transformă o poză...) |   |   (Dă viață imaginației...) |  |
|   +--------------------------+   +-----------------------------+  |
|                                                                   |
|   Numele Personajului: [___________________]                      |
|                                                                   |
|                                             [ Continuă > ]        |
+-------------------------------------------------------------------+
```

### Pasul 2: Studioul de Regie (Rafinare Iterativă)

Aceasta este inima modulului, unde are loc co-creația. Interfața este împărțită în două panouri.

**Layout:**
*   **Panoul din Stânga (Pânza Vizuală):**
    *   Afișează imaginea curentă a personajului.
    *   În timpul generării, afișează o animație de încărcare subtilă (ex: `Loader2` cu efect de "puls").
*   **Panoul din Dreapta (Control Conversațional):**
    *   **Istoricul Conversației:** O listă de mesaje care arată dialogul dintre utilizator și AI. Fiecare răspuns al AI-ului este însoțit de miniatura imaginii generate la acel pas.
    *   **Input de Chat:** O casetă de text în partea de jos cu un buton **[ 🎨 Rafinează ]**.

**Fluxul de Interacțiune:**
1.  După Pasul 1, AI-ul generează prima versiune a personajului, care apare în panoul din stânga.
2.  Utilizatorul examinează imaginea și scrie o instrucțiune în caseta de chat: *"Adaugă-i ochelari rotunzi și un fular roșu."*
3.  Apasă "Rafinează".
4.  Prompt-ul utilizatorului apare în istoricul conversației.
5.  Imaginea din stânga se actualizează cu noua versiune. Miniatura noii imagini apare în istoric, lângă prompt.
6.  Procesul se repetă până când utilizatorul este complet mulțumit.

**Concept Vizual:**
```
+--------------------------------------------------------------------------+
| Pasul 2: Regizează-ți personajul. Rafinează fiecare detaliu.              |
+--------------------------------------------------------------------------+
|                                          |                               |
|  +------------------------------------+  | Istoricul Rafinărilor:        |
|  |                                    |  |                               |
|  |                                    |  | > Descrie un spiriduș curajos  |
|  |      [ Imaginea Curentă a ]        |  |   cu păr verde.               |
|  |      [   Spiridușului     ]        |  | [Miniatură 1]                  |
|  |                                    |  |                               |
|  |                                    |  | > Adaugă-i o pălărie ascuțită. |
|  |                                    |  | [Miniatură 2]                  |
|  +------------------------------------+  |                               |
|                                          |                               |
|                                          +-------------------------------+
|                                          | [ Scrie o modificare... ] [🎨] |
+--------------------------------------------------------------------------+
|                                             [ Salvează Personajul > ]    |
+--------------------------------------------------------------------------+
```

### Pasul 3: Finalizare și Salvare "Character Card"

Odată ce aspectul vizual este perfect, utilizatorul finalizează și salvează personajul ca un asset reutilizabil.

**Layout:**
*   O vizualizare finală, mare, a imaginii personajului.
*   **Numele Personajului:** Câmp de text pre-completat, dar editabil.
*   **Descriere Oficială:** O zonă de text (`textarea`) pre-completată de AI pe baza întregului istoric de rafinare (ex: "Un spiriduș curajos cu păr verde, care poartă o pălărie ascuțită și un fular roșu."). Utilizatorul poate edita liber acest text. Această descriere va fi folosită ulterior în `StoryBook Studio` pentru a informa AI-ul despre personalitatea și atributele personajului.
*   Butonul final: **[ ✅ Salvează în Galerie ]**.

La salvare, un nou "Character Card" este adăugat în "Galeria de Personaje", gata pentru a fi folosit în nenumărate povești.

