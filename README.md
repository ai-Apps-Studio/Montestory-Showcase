# Montestory AI Creative Suite - Public Showcase

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-Full_Stack_AI-blueviolet?style=for-the-badge" alt="Full-Stack AI"/>
  <img src="https://img.shields.io/badge/AI-Gemini_&_Vertex_AI-4285F4?style=for-the-badge&logo=google-gemini" alt="Gemini & Vertex AI"/>
  <img src="https://img.shields.io/badge/Backend-Firebase-FFCA28?style=for-the-badge&logo=firebase" alt="Firebase"/>
  <img src="https://img.shields.io/badge/Web-React_&_Vite-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Mobile-Android_&_Kotlin-3DDC84?style=for-the-badge&logo=android" alt="React Native"/>
</p>

<p align="center">
  This repository is a public showcase of the <strong>Montestory AI Creative Suite</strong>, a complete ecosystem of applications designed to empower creators with powerful generative AI tools.
</p>

---

## 🏛️ Project Context & Purpose

This repository is a public mirror of the main private monorepo where all active development takes place. Its purpose is to showcase my skills in **Full-Stack AI development**, architectural design, and product vision while protecting the core intellectual property and operational secrets of the live project.

The **Montestory** ecosystem was built under **AI Apps Studio**, the applied AI R&D lab of **Ioan Ciprian Popa** -- Managing Partner & Chief Compliance Architect at [**Vantages Applied AI**](https://github.com/vantages-ai) ([`vantages.app`](https://vantages.app)).

➡️ **To see my full profile and other projects, visit [github.com/ai-Apps-coder](https://github.com/ai-Apps-coder).**

---

## ✨ The 3-Tier Ecosystem Architecture

The project is built on a 3-tier architecture, creating a complete business model from user acquisition to premium content creation and internal AI development.

#### 🔵 Tier 1: Public-Facing Apps (`Sparkles` & `Montestory`)
*   **Purpose:** Freemium products for mass user acquisition and conversion.
*   **Components:**
    *   **`Sparkles PWA`**: A lightweight, mobile-first Progressive Web App for instant access to "lite" AI tools.
    *   **`Montestory Android App`**: A React Native / Expo mobile client for on-the-go creation, focused on generating animated story videos.

#### 🟢 Tier 2: The Creator Platform (`Montessori Studio`)
*   **Purpose:** The premium `AI Web App` for serious content creators, educators, and therapists.
*   **Features:** Advanced `Generative AI` tools, multimedia creation modules (storybooks, videos), and an integrated Marketplace.

#### 🟣 Tier 3: The AI Development Hub (`Sparky Tuner`)
*   **Purpose:** The internal innovation lab for integrating and managing AI agents, fine-tuning models on Vertex AI, and pioneering new `AI Marketing` tools.

---

## 🚀 Core Features & Technical Highlights

This codebase demonstrates a wide range of modern development practices:

*   **Unified Monorepo:** The entire project is managed in a single monorepo using **npm workspaces**, allowing for efficient code sharing between the `studio`, `sparkles-pwa`, and `shared` packages.
*   **Multi-App Architecture:** Utilizes multiple Vite entry points (`index.html`, `sparkles.html`) to build and serve two distinct web applications from the same codebase.
*   **Full-Stack AI Orchestration:** A robust **Firebase Cloud Functions** backend (TypeScript) orchestrates complex, multi-step `Generative AI` workflows, such as:
    *   Generating storyboards from a single theme.
    *   Generating SEO-optimized YouTube titles, descriptions, and tags.
    *   Generating images, voice-overs, and assembling them into a final MP4 video file on the server.
*   **"Gemini Canvas" UI:** A core UI pattern featuring a conversational chat panel that drives iterative changes on a visual canvas, allowing users to "direct" the AI.
*   **"Character Card" System:** A feature that allows users to create a consistent, reusable character (based on photos or descriptions) that the AI uses across all generated illustrations.
*   **Role-Based Access Control (RBAC):** Secure routes and features are protected using Firebase Auth Custom Claims, restricting access to areas like the `/admin` panel.
*   **Therapeutic & Educational Focus:** The AI prompts and application logic are designed to serve specific, high-value use cases like **Montessori education**, **reminiscence therapy**, and **ADHD intervention tools**.

---

## 🛠️ Technology Stack

| Category       | Technologies                                                              |
|----------------|---------------------------------------------------------------------------|
| **Frontend**   | `React`, `TypeScript`, `Vite`, `Tailwind CSS`, `React Router`               |
| **Backend**    | `Firebase` (Cloud Functions, Firestore, Auth, Storage)                    |
| **AI & ML**    | `Google Gemini API`, `Vertex AI` (Imagen, Text-to-Speech), `fluent-ffmpeg`  |
| **Mobile**     | `React Native`, `Expo`, `TypeScript` (`Montestory-Android-App`)                           |
| **Architecture**| Monorepo (`npm workspaces`), Multi-App Entry Points                       |
| **DevOps**     | `GitHub Actions`, `Git` (Private/Public Showcase Workflow)                |