# Cum să Combinați Fișierele Zilnice de Date pentru Antrenament

Acest ghid explică cum să combinați multiplele fișiere de export zilnic `.jsonl` din Google Cloud Storage într-un singur fișier de antrenament mai mare. Aceasta este o practică recomandată pentru procesul de fine-tuning, deoarece asigură că modelul AI vede un set de date divers și cuprinzător în timpul unui singur job de antrenament, ceea ce duce, în general, la rezultate mai bune.

Vom folosi `gsutil`, unealta de linie de comandă pentru Google Cloud Storage.

## Pasul 1: Verificați Fișierele Sursă

Înainte de a combina fișierele, este o idee bună să le listați pentru a vă asigura că ați specificat calea corectă. Rulați următoarea comandă în terminalul `nix-shell`:

```bash
gsutil ls gs://vertex-bucket-sparky-firebase/sparky-studio-firestore-backups/training-exports/training_data_*.jsonl
```

Această comandă ar trebui să afișeze o listă cu toate fișierele de export zilnic pe care intenționați să le uniți (de ex., `...training_data_2024-08-15.jsonl`, `...training_data_2024-08-16.jsonl`, etc.).

## Pasul 2: Combinați Fișierele cu `gsutil compose`

Odată ce ați confirmat fișierele sursă, rulați comanda de mai jos pentru a le combina. Această comandă ia toate fișierele care se potrivesc modelului wildcard și le concatenează într-un singur fișier nou, numit `training_data.jsonl`, la rădăcina bucket-ului dumneavoastră.

```bash
gsutil compose gs://vertex-bucket-sparky-firebase/sparky-studio-firestore-backups/training-exports/training_data_*.jsonl gs://vertex-bucket-sparky-firebase/training_data.jsonl
```

### Cum Funcționează Comanda:
*   `gsutil compose`: Unealta pentru concatenarea obiectelor din Cloud Storage.
*   `gs://.../training_data_*.jsonl`: Obiectele sursă. Caracterul `*` acționează ca un wildcard pentru a selecta toate fișierele de export zilnic.
*   `gs://.../training_data.jsonl`: Obiectul destinație. Acesta este fișierul unic, combinat, pe care îl veți folosi pentru jobul de tuning.

După ce comanda se finalizează, veți avea un nou fișier `training_data.jsonl` în bucket-ul `vertex-bucket-sparky-firebase`. Puteți folosi calea către acest fișier (`gs://vertex-bucket-sparky-firebase/training_data.jsonl`) atunci când configurați jobul de tuning în consola Vertex AI.