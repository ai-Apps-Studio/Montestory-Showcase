# Workflow Guide: GitHub Project Management

This document describes the standard strategy for managing projects within **ai-Apps-Studio**. Each project will have a clean "public showcase" (for the portfolio) and a "private workshop" for day-to-day work.

## Strategy: "Public Showcase" and "Private Workshop"

For each project, we will use **two** repositories managed from a **single** folder on the computer:

1.  **PRIVATE Repository (`origin`):**
    *   **Purpose:** The "workshop". This is where active development, frequent commits, and experiments happen.
    *   **Name:** `Project-Name` (e.g., `Montestory`)

2.  **PUBLIC Repository (`showcase`):**
    *   **Purpose:** The portfolio "showcase". It contains a stable and clean version of the project that you can show to clients.
    *   **Name:** `Project-Name-Showcase` (e.g., `Montestory-Showcase`)

---

## Step-by-Step Guide for a New Project

Follow these steps every time you start a new project.

### Step 1: Create the Repositories on GitHub

Go to your **ai-Apps-Studio** organization and create **two** new repositories:

1.  **The Private Repository:**
    *   **Name:** `Project-Name`
    *   **Visibility:** **Private**
    *   **DO NOT** check "Add a README file".

2.  **The Public Repository:**
    *   **Name:** `Project-Name-Showcase`
    *   **Visibility:** **Public**
    *   **DO NOT** check "Add a README file".

### Step 2: Configure the Local Project

On your computer, open a terminal in your new project's folder.

```bash
# Initialize Git and create a first commit
git init -b main
git add .
git commit -m "Initial commit for the project"

# Connect the folder to the private "workshop" (the main remote)
git remote add origin https://github.com/ai-Apps-Studio/Project-Name.git

# Add the public "showcase" as a second remote
git remote add showcase https://github.com/ai-Apps-Studio/Project-Name-Showcase.git
```

### Pasul 3: Încarcă Versiunea Inițială în Ambele Locuri

La început, ambele repository-uri vor avea același cod.

```bash
# Trimite codul la repository-ul privat
git push -u origin main

# Trimite codul și la repository-ul public
git push -u showcase main
```

---

## Fluxul de Lucru Zilnic

Acum, managementul proiectului devine foarte simplu.

*   **Pentru munca de zi cu zi (privată):**
    *   După ce faci un commit, folosește comanda standard `git push`. Aceasta va trimite codul **doar** către repository-ul **privat**.
    ```bash
    git push
    ```

*   **Când vrei să actualizezi portofoliul public:**
    *   Când ai o versiune stabilă pe care vrei să o arăți lumii, folosește o comandă `push` care specifică destinația `showcase`.
    ```bash
    git push showcase main
    ```