# Sparky Studio: The AI Creative Suite

**Vision:** An AI-powered Creative IDE for non-programmers, focused on building complete "Workshop Kits." This ecosystem is designed for `AI App Developers` and `AI Freelancers` to build and scale creative, AI-powered tools.

## Pillar 1: The 3-Tier Ecosystem Architecture

*   **Tier 1 (Public-Facing):** Freemium products for mass user acquisition. This is the entry point for `AI Android` and `AI Web` users.
    *   **MonteStory:** The native Android app for on-the-go creation.
    *   **Sparkles (PWA):** The Progressive Web App for instant access.
*   **Tier 2 (Creator Platform): Montessori Studio (aka Studio):** The premium `AI Web App` (`studio.montessori-workshops.org`) for serious content creators. Features advanced `Generative AI` tools, multimedia creation modules, and an integrated Marketplace.
*   **Tier 3 (AI Development): Sparky Tuner (aka Sparky):** The internal `AI Development` panel. This is the innovation lab for integrating and managing AI agents, fine-tuning models, and pioneering new `AI Marketing` tools.

## Pillar 2: The Unified Monorepo File Architecture

The monorepo structure reflects the 3-tier architecture, enabling efficient `Full-Stack AI` development.

```
/Ai-apps-studio-montestory
|
|-- 📁 functions/                # The Common AI Backend (Firebase Cloud Functions)
|
|-- 📁 packages/                 # All Frontend AI Apps (Monorepo-style)
|   |
|   |-- 📦 studio/               # TIER 2: The Premium "Montessori Studio" AI Web App
|   |-- 📦 sparkles-pwa/          # TIER 1: The "Sparkles" AI Web App (PWA)
|   |-- 📦 sparkles-mobile/       # TIER 1: The "MonteStory" AI Android App
|   |-- 📦 shared/                # Shared Components, Hooks, and AI Services
|
|-- 📁 sparky-tuner/              # TIER 3: The Separate Module for AI Model Tuning
|
|-- 📁 docs/                      # All strategic and technical documentation
|
|-- firestore.rules
|-- firebase.json
|-- package.json
```

---

## Pillar 3: The V40 Implementation Roadmap

### Phase 1: Architectural Refactoring (Operation "Monorepo V40") - **COMPLETED**
**Objective:** Align the project's file structure with the final V40 architecture.

### Phase 2: Building the "Sparky Studio" Foundation
**Objective:** Implement the functional skeleton of the premium creator platform.
*   **➡️ Current Task (Action 2.1):** Implement Role-Based Access Control (RBAC) for routes (`/login`, `/app/*`, `/admin/*`) and create the `AdminRouteGuard` component.
*   **Action 2.2:** Build the "Creator Hub" UI (`/app/hub`) with its tab-based navigation system.
*   **Action 2.3:** Develop the "Gemini Canvas" adaptive layout for the workshop editor (`/app/editor/:workshopId`).

### Future Phases
*   **Multimedia Expansion:** Integrate `Generative AI` for Voice, Video, and Music.
*   **Marketplace Launch:** Implement Stripe Connect and the publishing workflow.
*   **Sparkles Development:** Build out the PWA and the native `AI Android App`.
*   **Advanced Intelligence:** Implement modules from Sparky Tuner and proactive `AI Marketing` agents.