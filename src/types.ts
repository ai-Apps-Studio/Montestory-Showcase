import { Timestamp } from 'firebase/firestore';

// Represents a single component within a project, like a coloring page or activity sheet.
export interface ProjectComponent {
  name: string;
  type: 'coloringPage' | 'activitySheet' | 'certificate' | 'story' | string; // Allow for future types
  // We can add more fields here later, like a reference to the generated asset.
}

// The main Project data structure, as stored in Firestore.
export interface Project {
  id: string; // Document ID from Firestore
  name: string; // The primary name/title of the project
  title?: string; // Often the same as name, but can be a more creative version from AI
  introduction?: string;
  description?: string; // A user-editable, more detailed description for internal notes or other uses.
  learningObjectives?: string[];
  suggested_component_list?: ProjectComponent[];

  // Timestamps
  createdDate: Timestamp;
  modifiedDate: Timestamp;

  // Status
  isArchived: boolean;

  // Showcase & Monetization Fields (from Plan V25)
  isFeatured?: boolean;
  etsyListingUrl?: string;
  showcaseImageUrl?: string; // URL to a representative image for the showcase
}