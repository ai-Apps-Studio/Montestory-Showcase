import { CreateProjectData, ListPublicProjectsData, ListMyCollectionsData, UpdateProjectData, UpdateProjectVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateProject(options?: useDataConnectMutationOptions<CreateProjectData, FirebaseError, void>): UseDataConnectMutationResult<CreateProjectData, undefined>;
export function useCreateProject(dc: DataConnect, options?: useDataConnectMutationOptions<CreateProjectData, FirebaseError, void>): UseDataConnectMutationResult<CreateProjectData, undefined>;

export function useListPublicProjects(options?: useDataConnectQueryOptions<ListPublicProjectsData>): UseDataConnectQueryResult<ListPublicProjectsData, undefined>;
export function useListPublicProjects(dc: DataConnect, options?: useDataConnectQueryOptions<ListPublicProjectsData>): UseDataConnectQueryResult<ListPublicProjectsData, undefined>;

export function useListMyCollections(options?: useDataConnectQueryOptions<ListMyCollectionsData>): UseDataConnectQueryResult<ListMyCollectionsData, undefined>;
export function useListMyCollections(dc: DataConnect, options?: useDataConnectQueryOptions<ListMyCollectionsData>): UseDataConnectQueryResult<ListMyCollectionsData, undefined>;

export function useUpdateProject(options?: useDataConnectMutationOptions<UpdateProjectData, FirebaseError, UpdateProjectVariables>): UseDataConnectMutationResult<UpdateProjectData, UpdateProjectVariables>;
export function useUpdateProject(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateProjectData, FirebaseError, UpdateProjectVariables>): UseDataConnectMutationResult<UpdateProjectData, UpdateProjectVariables>;
