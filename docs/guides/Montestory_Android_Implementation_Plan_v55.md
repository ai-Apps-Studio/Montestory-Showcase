# Implementation Plan v55: "Montestory" - AI Android Storybook Video Generator

**Objective:** Consolidate the strategic and technical vision for the "Montestory" `AI Android App`. This plan focuses on creating a complete workflow, from idea to a monetizable animated YouTube video, using the `Animated_Story_Video_Generation_gemini.ipynb` example as a technical foundation.

## 1. Strategic Vision (v55)

We are focusing exclusively on **Montestory**, an `AI Android App` that allows users (parents, educators) to create personalized, animated story videos. The final product is not just a video, but a content package ready to be published and monetized on platforms like YouTube.

*   **Main Product:** The "Montestory" `AI Android App`.
*   **Creation Flow:** A guided, step-by-step process inspired by the linear flow of the reference notebook. The user defines a theme, the AI generates a storyboard, and then the entire video package is created with a single action.
*   **Final Output:** An MP4 video file and a package of `YouTube SEO` metadata (title, description, tags).
*   **Monetization:** Will focus on content creators who want to populate children's YouTube channels with original, high-quality material.

## 2. Technical Architecture

We will implement a robust backend on Firebase Cloud Functions that orchestrates the entire `Generative AI` process, similar to the logic in the Python notebook but adapted for a scalable production environment.

### Step 1: Defining the Data Model (Firestore)

We will update the `Project` interface to include the new fields required for video and SEO. This change ensures we can store all generated artifacts in one place.

**Location:** `packages/shared/src/types.ts` (to maintain type consistency across the monorepo).

**Changes:**
*   Add a `youtubeSeoContent` field to the `Project` interface.
*   Ensure `animatedVideoUrl` is present.

### Step 2: Creating the Backend Orchestrator Function

We will create a single HTTPS Callable Function that manages the entire generation process. This replaces the manual execution of a notebook and ensures scalability and security.

*   **Cloud Function:** `generateAnimatedStorybook(data: { projectId: string }, context)`
*   **Location:** `functions/src/video.ts`
*   **Logic:**
    1.  **Validation:** Verify user authentication and permissions (`context.auth`).
    2.  **Data Fetching:** Read the `Project` document from Firestore using `projectId`. The project must already contain a generated `storyboard` (a list of scenes with text and image prompts).
    3.  **Generate YouTube SEO (NEW):**
        *   Build a prompt for Gemini based on the story theme from `project.configData`.
        *   **Example Prompt:** `"Generate an SEO-friendly title (max 70 characters), a detailed description (2-3 paragraphs), and a list of 15 relevant YouTube tags for an animated children's story with the theme: '[story theme]'."`
        *   Call Gemini and parse the JSON response.
    4.  **Generate Full Narration:**
        *   Concatenate the `audio_text` from all storyboard scenes.
        *   Call the Text-to-Speech API to generate a single `narration.mp3` audio file.
        *   Save the file to Cloud Storage.
    5.  **Generate Images (in Parallel):**
        *   For each scene in the storyboard, generate an image using the Imagen API.
        *   The prompt for each image will be a combination of `image_prompt` and `character_description` from the scene to ensure consistency.
        *   Save each image to Cloud Storage (e.g., `images/{projectId}/{sceneId}.jpg`).
    6.  **Assemble Video (Server-Side):**
        *   Using a robust library like `fluent-ffmpeg`, combine the images and the `narration.mp3` audio file. The duration of each image will be calculated proportionally to the length of the narrated text for that scene.
        *   Combine all clips into a single MP4 file.
    7.  **Finalize:**
        *   Save the final video to Cloud Storage.
        *   Update the `Project` document in Firestore with the `animatedVideoUrl` and the new `youtubeSeoContent` object.

### Step 3: Implementation in the "Montestory" Android App

The app will be developed in Kotlin with Jetpack Compose, following the strategic direction.

*   **Creation Screen:**
    1.  A text field where the user enters the story theme (e.g., "a fox who learns to fly").
    2.  A "Generate Storyboard" button. This calls a backend function (`generateStoryScenes`) that returns an array of `Scene` objects.
*   **Storyboard Editor Screen:**
    1.  Displays the generated scenes in a list. The user can edit the text of each scene.
    2.  A prominent **[🎬 Generate Animated Video]** button.
*   **Video Generation Flow:**
    1.  On button press, the app calls the `generateAnimatedStorybook` backend function with the `projectId`.
    2.  Displays a loading state (e.g., "Generating the magic... This may take a few minutes.").
    3.  The app listens for changes to the `Project` document in Firestore.
*   **Result Screen:**
    1.  When `animatedVideoUrl` and `youtubeSeoContent` appear in the document, the app navigates to this screen.
    2.  Displays the video player with the final result.
    3.  Displays read-only text fields with the generated YouTube title, description, and tags, with "Copy" buttons for each, facilitating easy publishing.