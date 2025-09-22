# Montestory Web Studio

<p>
  <img src="https://img.shields.io/badge/Framework-React-61DAFB?style=for-the-badge&logo=react" alt="React"/>
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Backend-Firebase-FFCA28?style=for-the-badge&logo=firebase" alt="Firebase"/>
  <img src="https://img.shields.io/badge/AI-Gemini_API-4285F4?style=for-the-badge&logo=google-gemini" alt="Gemini API"/>
</p>

This repository contains the public source code for the **Montestory Web Studio**, the premium `AI Web App` for serious content creators within the Montestory ecosystem.

---

## 🏛️ Project Context

This application is the **Tier 2 Creator Platform** of the larger **Montestory** ecosystem, developed by **ai-Apps-Studio**.

While this repository showcases the frontend implementation of the web studio, the complete project—including the backend services, the `sparkles-pwa`, the `montestory-android-app`, and the AI model tuning pipeline—is managed in a private monorepo. This separation allows me to share my web development skills while protecting the core intellectual property of the ecosystem.

➡️ **To see my full profile and other projects, visit github.com/ai-Apps-coder.**

## ✨ Core Features

*   **Monorepo Architecture:** This package is part of a larger monorepo, sharing types, hooks, and components from a `packages/shared` directory.
*   **Role-Based Access Control (RBAC):** Secure routes and features for different user roles (e.g., `/admin` panel).
*   **Advanced AI Modules:** Integrates multiple AI-powered creation modules, such as the "Montessori Workshop Creator" and "StorySpark Studio".
*   **Interactive "Gemini Canvas":** A core UI concept featuring a conversational chat panel that drives changes on a visual canvas.
*   **Full-Stack Integration:** Communicates with a secure Firebase Cloud Functions backend for all data and AI operations.

## 🛠️ Technology Stack

This project demonstrates proficiency in:

*   **Frontend Development:** React, TypeScript, Vite, Tailwind CSS, `react-router-dom`.
*   **State Management:** React Context API for global state.
*   **Monorepo Structure:** Using npm workspaces to manage shared code between different applications (`studio`, `sparkles-pwa`).
*   **AI Integration:** Consuming APIs from a backend powered by Google's Gemini and other Vertex AI services.
