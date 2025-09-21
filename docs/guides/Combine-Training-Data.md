# How to Combine Daily Training Data Files

This guide explains how to combine multiple daily `.jsonl` export files from Google Cloud Storage into a single, larger training file. This is a recommended practice for the fine-tuning process, as it ensures the AI model sees a diverse and comprehensive dataset during a single training job, which generally leads to better results.

We will use `gsutil`, the command-line tool for Google Cloud Storage.

## Step 1: Verify the Source Files

Before combining the files, it's a good idea to list them to ensure you have specified the correct path. Run the following command in your `nix-shell` terminal:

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