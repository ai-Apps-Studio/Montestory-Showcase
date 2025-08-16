Plan Tehnic: Logica Paginilor /settings și /admin
Obiectiv: Definirea arhitecturii și a funcționalităților pentru secțiunile de setări și administrare în întregul ecosistem Sparky, asigurând o separare clară a responsabilităților între cele trei aplicații.
1. Sparky Studio (studio.montessori-workshops.org)
Aceasta este platforma noastră principală și, prin urmare, va conține cele mai complexe pagini de setări și singurul panou de administrare.
Pagina /settings (Setări Cont Creator)
Scop: Oferă creatorilor control total asupra contului și a preferințelor lor. Această pagină este accesibilă oricărui utilizator autentificat.
Componente Cheie:
Profil: Câmpuri pentru a actualiza numele de afișare și o secțiune securizată pentru a schimba parola.
Abonament și Facturare:
Afișează planul curent al utilizatorului (Free, Premium, Creator).
Un buton "Gestionează Abonamentul" care redirecționează utilizatorul către portalul securizat Stripe Customer Portal pentru a-și actualiza cardul, vizualiza facturile sau anula abonamentul.
Chei API Externe: O secțiune unde creatorii își pot introduce și salva în mod securizat cheile API pentru Etsy și TPT (necesare pentru Faza 4 - Sparky Consultant).
Notificări: Comutatoare pentru a activa/dezactiva notificările prin e-mail (ex: "Anunțuri despre funcționalități noi", "Newsletter săptămânal cu sfaturi").
Ștergere Cont: O secțiune "zonă de pericol" pentru ștergerea permanentă a contului.
Pagina /admin (Panou de Administrare și Dezvoltare)
Scop: Centrul de comandă exclusiv pentru echipa de dezvoltare și administratori. Accesul la această rută (/admin/*) este protejat de o gardă de rol care verifică dacă utilizatorul are un Custom Claim de role: 'admin'.
Componente Cheie (structurate ca un panou de bord cu sub-pagini):
Dashboard Admin: O privire de ansamblu cu metrici cheie: număr de utilizatori noi, abonamente active, venituri, număr de propuneri în așteptare pentru Showcase.
Managementul Utilizatorilor: O listă a tuturor utilizatorilor platformei, cu posibilitatea de a căuta, filtra și modifica manual rolul unui utilizator (ex: a-i acorda acces Creator unui partener).
Moderare Showcase: Panoul unde apar toate propunerile de la comunitate, cu butoane pentru a Aproba sau Respinge.
Sparky-Tuner (Modul Integrat):
Aceasta va fi o secțiune dedicată în panoul de admin.
Va avea propria sa interfață unde echipa de dev poate încărca seturi de date, poate lansa job-uri de fine-tuning pe Vertex AI, poate compara performanța modelelor și poate promova un model "tunat" pentru a fi folosit în producție de către un anumit agent.
Managementul Agenților: Un panou unde putem configura agenții pre-construiți, activa sau dezactiva unelte pentru ei și vizualiza log-urile de utilizare.
2. Sparkles PWA (create.montessori-workshops.org)
Această aplicație este concepută pentru simplitate și conversie. Pagina de setări va reflecta acest lucru.
Pagina /settings
Scop: Oferă funcționalități de bază pentru managementul contului și subliniază beneficiile platformei complete.
Componente Cheie:
Profil Simplificat: Doar opțiuni pentru schimbarea numelui și a parolei.
Status Cont: O secțiune clară care arată statusul Free și afișează numărul de generări AI rămase în luna curentă.
Call to Action (CTA) Principal: Un card mare, atractiv: "Ești gata pentru unelte avansate? Treci la Sparky Studio!" cu o listă a beneficiilor (generări nelimitate, unelte de marketing, marketplace) și un buton care duce la studio.montessori-workshops.org.
Logout și Ștergere Cont.
Pagina /admin
Nu există. Funcționalitățile de administrare sunt centralizate exclusiv în platforma Sparky Studio pentru a menține aplicația "Lite" curată și securizată.
3. Sparkles Mobile (Aplicația Android)
Experiența pe mobil trebuie să fie nativă și extrem de simplă.
Ecranul de Setări
Scop: Oferă acces rapid la setările esențiale ale contului, într-o interfață nativă.
Componente Cheie (folosind componente native React Native):
Profil: Navighează către un ecran separat pentru schimbarea numelui/parolei.
Status Cont: Similar cu PWA, afișează generările rămase.
Upgrade CTA: Un buton proeminent care deschide browser-ul web la pagina de abonamente a Sparky Studio.
Notificări Push: Un comutator nativ pentru a activa/dezactiva notificările push.
Link-uri Utile: Link-uri către "Termeni și Condiții" și "Politică de Confidențialitate".
Logout.
Ecranul de Admin
Nu există. La fel ca la PWA, administrarea se face exclusiv din platforma web Sparky Studio.
