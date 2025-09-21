## 1. Project Mission & Core Objective

**Project Mission:** To build "Sparky Studio," an AI-powered "Creative IDE" for non-programmers, enabling them to create complete "Workshop Kits." This project is a flagship for `AI Apps Developer` and `AI Freelancer` portfolios.

**Your Primary Objective:** Your main goal is to **refactor and align the existing codebase** with the **V40 architecture** described in the `README.md` and `docs/` directory.

- **Prioritize refactoring** existing code over writing new code from scratch, unless explicitly instructed.
- The project has largely completed the "Phase 1" architectural reorganization.
- The **current focus** is **"Phase 2: Building the Sparky Studio Foundation,"** starting with Action 2.1: implementing Role-Based Access Control (RBAC).

## 2. The 3-Tier Architecture

The ecosystem is built on three distinct levels. Understand which level a task applies to:

- **Tier 1: Sparkles (Public Platform):** The Freemium `AI Web App` (PWA) in `packages/sparkles-pwa` and the `AI Android App` in `packages/sparkles-mobile`. Its goal is user acquisition.
- **Tier 2: Sparky Studio (Creator Platform):** The premium `AI Web App` (`packages/studio`) for content creators. This is the core of the project and the current development focus.
- **Tier 3: Sparky Tuner (AI Development Platform):** The internal tools (`sparky-tuner/`) for AI model management and `AI Development`.

## 3. File Architecture & Key Directories

The project uses a monorepo structure located in the `/packages` directory.

- `packages/studio/`: **(Primary Focus)** The source code for the main "Sparky Studio" web application.
- `packages/shared/`: **(Very Important)** Contains shared logic, hooks (`useAuth`, `useProjects`), UI components, services, and types used across all packages. **Always check here first for reusable code.**
- `packages/sparkles-pwa/`: The public-facing PWA.
- `packages/sparkles-mobile/`: The native `AI Android App`.
- `functions/`: The **Common AI Backend** for the entire ecosystem, built on Firebase Cloud Functions.
- `sparky-tuner/`: A separate module for internal `AI Development` tools.
- `docs/`: The source of truth for high-level architectural plans ("V40 Blueprint").
- `README.md`: Contains the project roadmap and current development phase. **Consult this file first for context on any task.**

## 4. How to Get Context & Execute Tasks

To work effectively, follow these steps:

1.  **Check the Roadmap:** Before starting any task, read `README.md` to understand the current goal (e.g., "Phase 2, Action 2.1").
2.  **Understand the Architecture:** For deep architectural questions, the `docs/docs dev/` folder contains the detailed V40 blueprints.
3.  **Find Reusable Code:** Before writing any new hook, service, or component, **search in `packages/shared/`** to see if it already exists.
4.  **Locate Backend Logic:** For any tasks related to data fetching, user management, or server-side `Generative AI` logic, look in `functions/src/`.
5.  **Refactor, Don't Recreate:** When asked to implement a feature, first search the codebase (especially in `packages/studio/` and `packages/shared/`) for existing but outdated implementations. Your task is to update them to the V40 standard.
6.  **Current Task Context:** The next step is **Action 2.1**: "Implement Role-Based Access Control (RBAC) for routes (`/login`, `/app/*`, `/admin/*`) and an `AdminRouteGuard` component." You should start by looking for routing-related files inside `packages/studio/src/`.

## 5. Technology Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend:** Firebase (Cloud Functions, Firestore, Authentication)
- **AI:** Google Gemini
- **Testing:** Jest
- **Package Management:** npm (in a monorepo-style setup)
