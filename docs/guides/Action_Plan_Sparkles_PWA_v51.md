# Immediate Action Plan (v51): "Sparkles PWA" Development

**Objective:** Transform the `index-tsx-lite-montessori-storybook.md` prototype into a functional PWA, "Sparkles," by refactoring the code into a monorepo structure and focusing on the "Lite" user experience.

---

### Phase 1: Prototype Deconstruction and Monorepo Organization (Operation "Shared Code")

**Goal:** Create a clean, reusable, and scalable code foundation. We start by extracting common logic from the monolithic file.

*   **Action 1.1: Create the File Structure.**
    *   We will create the `/packages/shared` and `/packages/sparkles-pwa` directories. This is the first step in aligning with the final V40 architecture.

*   **Action 1.2: Extract Common Typings (`types.ts`).**
    *   We will move **all** TypeScript interfaces (`UserProfile`, `Project`, `MontessoriWorkshopConfig`, `VisualStyle`, etc.) from `index-tsx-lite-montessori-storybook.md` into a new file: `packages/shared/src/types.ts`.

*   **Action 1.3: Extract Common Utilities (`utils.ts`).**
    *   We will move pure helper functions like `parseJsonFromAiResponse`, `addPdfBrandingFooter`, and `exportAsZip` into a new file: `packages/shared/src/utils.ts`.

*   **Action 1.4: Centralize Configuration and Context.**
    *   We will move the `firebase.ts` configuration file and the `AuthContext.tsx` authentication context into `packages/shared/src/lib/`.

---

### Phase 2: Building the "Sparkles PWA" Core

**Goal:** Create the functional PWA using the extracted shared code.

*   **Action 2.1: Create the Application Entry Point.**
    *   We will create `packages/sparkles-pwa/src/index.tsx` and move the logic of the main `AIPlayLearnStudioApp` component here. All imports will be updated to use `packages/shared`.

*   **Action 2.2: Adapt the `MontessoriWorkshopCreator` Module for "Lite" Mode.**
    *   In `packages/sparkles-pwa/src/modules/`, we will create a simplified version of `MontessoriWorkshopCreatorModule`. For the PWA, we will initially hide the `ADHD Intervention` and `Reminiscence Therapy` options to keep the interface simple and focused on the main use case.

*   **Action 2.3: Implement Essential Views (Mobile-First).**
    *   We will move and adapt the React components for `DashboardView`, `CreateProjectView`, and `WorkshopEditorView` into `packages/sparkles-pwa/src/views/`, ensuring they are optimized for a flawless mobile experience.

---

### Phase 3: Key Feature Implementation and Launch

**Goal:** Prepare the application for real users.

*   **Action 3.1: Activate the Freemium Model.**
    *   We will definitively connect the generation functions (`handleGenerateBlueprint`, etc.) to the `checkAndIncrementAiUsage` logic in the backend to correctly track and limit usage for free accounts.

*   **Action 3.2: Configure the PWA.**
    *   We will create the `public/manifest.json` and a basic `public/service-worker.js` file in the `sparkles-pwa` package to make the application installable on the device's home screen.

*   **Action 3.3: Build the Conversion Funnel.**
    *   We will add UI elements (banners, "Upgrade" buttons, disabled premium features) that explain the benefits of the full "Sparky Studio" platform and guide users towards a future upgrade.
