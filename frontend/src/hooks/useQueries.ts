import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Principal } from '@dfinity/principal';
import { UserProfile, UserInfo, UserRole, ApprovalStatus, ScoreEntry } from '../backend';

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ['userProfile'],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('No actor');
      return actor.saveUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
}

export function useUserApprovalStatus() {
  const { actor, isFetching } = useActor();
  return useQuery<ApprovalStatus>({
    queryKey: ['userApprovalStatus'],
    queryFn: async () => {
      if (!actor) throw new Error('No actor available');
      return actor.getCurrentUserApprovalStatus();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCurrentUserAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ['isCurrentUserAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCurrentUserAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCurrentUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ['currentUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('No actor available');
      return actor.getCurrentUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListUsers() {
  const { actor, isFetching } = useActor();
  return useQuery<UserInfo[]>({
    queryKey: ['listUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ user, approval }: { user: string, approval: ApprovalStatus }) => {
      if (!actor) throw new Error('No actor');
      return actor.setApproval(Principal.fromText(user), approval);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listUsers'] });
    },
  });
}

export function useAssignRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ user, role }: { user: string, role: UserRole }) => {
      if (!actor) throw new Error('No actor');
      return actor.assignRole(Principal.fromText(user), role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['listUsers'] });
    },
  });
}

// Score-related queries
export function useSaveScore() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (score: number) => {
      if (!actor) throw new Error('No actor');
      return actor.saveScore(BigInt(score));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['topScores'] });
      queryClient.invalidateQueries({ queryKey: ['userHighScore'] });
    },
  });
}

export function useLeaderboard() {
  const { actor, isFetching } = useActor();
  return useQuery<ScoreEntry[]>({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getLeaderboard();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTopScores(limit: number = 10) {
  const { actor, isFetching } = useActor();
  return useQuery<ScoreEntry[]>({
    queryKey: ['topScores', limit],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopScores(BigInt(limit));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserHighScore(user?: Principal) {
  const { actor, isFetching } = useActor();
  return useQuery<bigint | null>({
    queryKey: ['userHighScore', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return null;
      return actor.getUserHighScore(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}

export function useUserScores(user?: Principal) {
  const { actor, isFetching } = useActor();
  return useQuery<ScoreEntry[]>({
    queryKey: ['userScores', user?.toString()],
    queryFn: async () => {
      if (!actor || !user) return [];
      return actor.getUserScores(user);
    },
    enabled: !!actor && !isFetching && !!user,
  });
}

// Game start counter queries
export function useGameStartCount() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ['gameStartCount'],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getGameStartCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIncrementGameStartCount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('No actor');
      return actor.incrementGameStartCount();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gameStartCount'] });
    },
  });
}
