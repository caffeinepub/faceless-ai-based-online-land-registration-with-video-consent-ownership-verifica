import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { BasicUserProfile, Document, LandRegistration, VideoConsent, AuditLog, AppRole } from '../backend';
import { Principal } from '@dfinity/principal';

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<BasicUserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: BasicUserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// Document Queries
export function useGetMyDocuments() {
  const { actor, isFetching } = useActor();

  return useQuery<Document[]>({
    queryKey: ['myDocuments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyDocuments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadDocument() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (document: Document) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadDocument(document);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myDocuments'] });
    },
  });
}

// Registration Queries
export function useGetMyRegistrations() {
  const { actor, isFetching } = useActor();

  return useQuery<LandRegistration[]>({
    queryKey: ['myRegistrations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyRegistrations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateLandRegistration() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (registration: LandRegistration) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createLandRegistration(registration);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRegistrations'] });
    },
  });
}

// Video Consent Queries
export function useUploadConsentVideo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (consent: VideoConsent) => {
      if (!actor) throw new Error('Actor not available');
      return actor.uploadConsentVideo(consent);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myRegistrations'] });
    },
  });
}

export function useGetVideoConsent(registrationId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<VideoConsent | null>({
    queryKey: ['videoConsent', registrationId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getVideoConsent(registrationId);
    },
    enabled: !!actor && !isFetching && !!registrationId,
  });
}

// Registrar Queries
export function useAllRegistrations() {
  const { actor, isFetching } = useActor();

  return useQuery<LandRegistration[]>({
    queryKey: ['allRegistrations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.allRegistrations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllDocuments() {
  const { actor, isFetching } = useActor();

  return useQuery<Document[]>({
    queryKey: ['allDocuments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.allDocuments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllVideoConsents() {
  const { actor, isFetching } = useActor();

  return useQuery<VideoConsent[]>({
    queryKey: ['allVideoConsents'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.allVideoConsents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApproveReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (registrationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.approveReview(registrationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
    },
  });
}

export function useRejectReview() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (registrationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectReview(registrationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allRegistrations'] });
    },
  });
}

export function useGetUserAuditLog(user: Principal) {
  const { actor, isFetching } = useActor();

  return useQuery<AuditLog[]>({
    queryKey: ['auditLog', user.toString()],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserAuditLog(user);
    },
    enabled: !!actor && !isFetching,
  });
}
