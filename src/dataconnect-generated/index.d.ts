import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Collection_Key {
  id: UUIDString;
  __typename?: 'Collection_Key';
}

export interface CreateProjectData {
  project_insert: Project_Key;
}

export interface ListMyCollectionsData {
  collections: ({
    id: UUIDString;
    name: string;
    description?: string | null;
  } & Collection_Key)[];
}

export interface ListPublicProjectsData {
  projects: ({
    id: UUIDString;
    title: string;
    description?: string | null;
    projectType: string;
  } & Project_Key)[];
}

export interface ProjectCollection_Key {
  projectId: UUIDString;
  collectionId: UUIDString;
  __typename?: 'ProjectCollection_Key';
}

export interface Project_Key {
  id: UUIDString;
  __typename?: 'Project_Key';
}

export interface SubscriptionPlan_Key {
  id: UUIDString;
  __typename?: 'SubscriptionPlan_Key';
}

export interface UpdateProjectData {
  project_update?: Project_Key | null;
}

export interface UpdateProjectVariables {
  id: UUIDString;
}

export interface UserSubscription_Key {
  id: UUIDString;
  __typename?: 'UserSubscription_Key';
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateProjectRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<CreateProjectData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<CreateProjectData, undefined>;
  operationName: string;
}
export const createProjectRef: CreateProjectRef;

export function createProject(): MutationPromise<CreateProjectData, undefined>;
export function createProject(dc: DataConnect): MutationPromise<CreateProjectData, undefined>;

interface ListPublicProjectsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListPublicProjectsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListPublicProjectsData, undefined>;
  operationName: string;
}
export const listPublicProjectsRef: ListPublicProjectsRef;

export function listPublicProjects(): QueryPromise<ListPublicProjectsData, undefined>;
export function listPublicProjects(dc: DataConnect): QueryPromise<ListPublicProjectsData, undefined>;

interface ListMyCollectionsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyCollectionsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyCollectionsData, undefined>;
  operationName: string;
}
export const listMyCollectionsRef: ListMyCollectionsRef;

export function listMyCollections(): QueryPromise<ListMyCollectionsData, undefined>;
export function listMyCollections(dc: DataConnect): QueryPromise<ListMyCollectionsData, undefined>;

interface UpdateProjectRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProjectVariables): MutationRef<UpdateProjectData, UpdateProjectVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateProjectVariables): MutationRef<UpdateProjectData, UpdateProjectVariables>;
  operationName: string;
}
export const updateProjectRef: UpdateProjectRef;

export function updateProject(vars: UpdateProjectVariables): MutationPromise<UpdateProjectData, UpdateProjectVariables>;
export function updateProject(dc: DataConnect, vars: UpdateProjectVariables): MutationPromise<UpdateProjectData, UpdateProjectVariables>;

