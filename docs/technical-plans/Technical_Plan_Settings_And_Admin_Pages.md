# Technical Plan: Logic for /settings and /admin Pages
**Objective:** Define the architecture and functionality for the settings and administration sections across the Sparky ecosystem, ensuring a clear separation of responsibilities between the three applications.

## 1. Sparky Studio (studio.montessori-workshops.org)
This is our main platform and will therefore contain the most complex settings pages and the only administration panel.

### /settings Page (Creator Account Settings)
**Goal:** Provide creators with full control over their account and preferences. This page is accessible to any authenticated user.
*   **Key Components:**
    *   **Profile:** Fields to update display name and a secure section to change the password.
    *   **Subscription & Billing:**
        *   Displays the user's current plan (Free, Premium, Creator).
        *   A "Manage Subscription" button that redirects the user to the secure Stripe Customer Portal to update their card, view invoices, or cancel their subscription.
    *   **External API Keys:** A section where creators can securely enter and save their API keys for Etsy and TPT (required for Phase 4 - Sparky Consultant).
    *   **Notifications:** Toggles to enable/disable email notifications (e.g., "New Feature Announcements," "Weekly Tips Newsletter").
    *   **Delete Account:** A "danger zone" section for permanent account deletion.

### /admin Page (Administration and Development Panel)
**Goal:** The exclusive command center for the development team and administrators. Access to this route (`/admin/*`) is protected by a role-based guard that checks if the user has a `role: 'admin'` Custom Claim.
*   **Key Components (structured as a dashboard with sub-pages):**
    *   **Admin Dashboard:** An overview with key metrics: new user count, active subscriptions, revenue, number of pending Showcase submissions.
    *   **User Management:** A list of all platform users, with the ability to search, filter, and manually change a user's role (e.g., grant Creator access to a partner).
    *   **Showcase Moderation:** The panel where all community submissions appear, with buttons to Approve or Reject.
    *   **Sparky-Tuner (Integrated Module):**
        *   This will be a dedicated section within the admin panel.
        *   It will have its own interface where the dev team can upload datasets, launch fine-tuning jobs on Vertex AI, compare model performance, and promote a tuned model to be used in production by a specific agent.
    *   **Agent Management:** A panel where we can configure pre-built agents, enable or disable tools for them, and view usage logs.

## 2. Sparkles PWA (create.montessori-workshops.org)
This app is designed for simplicity and conversion. The settings page will reflect this.

### /settings Page
**Goal:** Provide basic account management features and highlight the benefits of the full platform.
*   **Key Components:**
    *   **Simplified Profile:** Only options to change name and password.
    *   **Account Status:** A clear section showing the Free status and the number of remaining AI generations for the current month.
    *   **Main Call to Action (CTA):** A large, attractive card: "Ready for advanced tools? Upgrade to Sparky Studio!" with a list of benefits (unlimited generations, marketing tools, marketplace) and a button that leads to `studio.montessori-workshops.org`.
    *   **Logout and Delete Account.**

### /admin Page
**Does not exist.** Administration functionalities are centralized exclusively in the Sparky Studio platform to keep the "Lite" app clean and secure.

## 3. Sparkles Mobile (The Android App)
The mobile experience must be native and extremely simple.

### Settings Screen
**Goal:** Provide quick access to essential account settings in a native interface.
*   **Key Components (using native React Native components):**
    *   **Profile:** Navigates to a separate screen for changing name/password.
    *   **Account Status:** Similar to the PWA, displays remaining generations.
    *   **Upgrade CTA:** A prominent button that opens the web browser to the Sparky Studio subscription page.
    *   **Push Notifications:** A native toggle to enable/disable push notifications.
    *   **Useful Links:** Links to "Terms and Conditions" and "Privacy Policy."
    *   **Logout.**

### Admin Screen
**Does not exist.** Just like the PWA, administration is handled exclusively from the Sparky Studio web platform.
