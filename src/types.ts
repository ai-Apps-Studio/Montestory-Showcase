/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Represents a user within the application, mapping from Firebase Auth.
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

// Defines the possible views/pages in the application for routing.
export type ActiveView =
  | 'login'
  | 'signup'
  | 'welcome'
  | 'dashboard'
  | 'create-project'
  | 'workshop-editor'
  | 'project-preview'
  | 'showcase'
  | 'template-detail'
  | 'settings'
  | 'taxonomies'
  | 'workspaces';

// Represents a single option in a quiz question.
export interface QuizOption {
  id: string;
  text: string;
  isCorrect?: boolean;
}

// Represents a single question in a quiz.
export interface QuizQuestion {
  id: string;
  questionText: string;
  options: QuizOption[];
}

// The structure for the 'content' field when a component is a Quiz.
export interface QuizContent {
  questions: QuizQuestion[];
}

// Represents a generic component within a project (e.g., a text block, an image, a quiz).
export interface ProjectComponent {
  id: string;
  type: 'TextSection' | 'Image' | 'Quiz';
  title: string;
  content: string | QuizContent;
}

// Represents a user-created project.
export interface Project {
  id: string;
  name: string;
  title: string;
  description: string;
  ownerId: string;
  createdAt: any; // Firestore serverTimestamp
  coverImageUrl?: string;
  components?: ProjectComponent[];
}

// Represents a template available in the showcase.
export interface Template {
  id: string;
  title: string;
  description: string;
  creatorName: string;
  averageRating: number;
  price: number;
  coverImageUrl?: string;
  baseComponents?: ProjectComponent[];
}

// Represents the global application settings.
export interface AppSettings {
  apiKey: string;
  brandName: string;
  tunedModelEndpoint?: string; // Full resource name, e.g., projects/your-project/locations/us-central1/endpoints/12345
}