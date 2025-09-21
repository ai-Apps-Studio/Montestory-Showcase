# Technical Guide: The "Hero of the Story" Premium Service Flow on Etsy

**Objective:** Standardize the technical process for selling and delivering hyper-personalized storybooks, from the Etsy order to digital delivery. This is a core `AI Freelancer` workflow.

## Step 1: Etsy Listing Configuration

*   **Product Type:** `Digital file`.
*   **Personalization:** Enable the personalization section with two mandatory fields: "Child's Name" and "Story Theme."
*   **Post-Purchase Instructions:** In the "Description" and "Message to buyers" sections, add clear text: *"Thank you for your order! To complete the personalization, please upload 2-3 clear photos of the story's hero using the secure link you will receive via email and Etsy messages shortly."*

## Step 2: Automatic Order Retrieval

*   **Component:** A Firebase Cloud Function (`pollEtsyOrders`) runs at regular intervals (e.g., every 15 min).
*   **Actions:**
    1.  Calls the Etsy API to retrieve new, paid orders for the specific listing.
    2.  For each order, creates a document in `etsy_orders_processing/{orderId}` in Firestore.
    3.  The document is saved with `status: 'new_waiting_for_photos'` and the order details.
    4.  An internal system notifies the operator that a new order is awaiting client materials.

## Step 3: The Creation Process (Operator Dashboard)

*   **Interface:** Operators have an internal dashboard listing orders with the status `photos_uploaded`.
*   **Operator Workflow:**
    1.  Select an order.
    2.  Open the **StoryBook Studio** with the pre-loaded data.
    3.  **Character Studio:** Upload the client's photos, then generate and refine the `Character Card`.
    4.  **Storyboard:** Generate the story text based on the theme.
    5.  **Interactive Canvas:** Go through each scene, generate the illustration, and edit it iteratively until perfect.
    6.  **Finalize:** Generate the final PDF. The system uploads it to Cloud Storage and updates the order document with the URL and `status: 'completed'`.

## Step 4: Automated Delivery

*   **Component:** A Firebase Cloud Function (`deliverFinalProduct`) is triggered when the document status is updated to `completed`.
*   **Actions:**
    1.  Retrieves the secure PDF URL.
    2.  Calls the Etsy API to send a message to the client with the download link.
    3.  Marks the order on Etsy as "Completed".