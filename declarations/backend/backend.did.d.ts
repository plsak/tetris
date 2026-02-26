import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export type ApprovalStatus = { 'pending' : null } |
  { 'approved' : null } |
  { 'rejected' : null };
export interface ScoreEntry {
  'principal' : Principal,
  'displayName' : string,
  'score' : bigint,
  'timestamp' : Time,
}
export type Time = bigint;
export interface UserInfo {
  'principal' : Principal,
  'role' : UserRole,
  'approval' : ApprovalStatus,
}
export interface UserProfile { 'name' : string }
export type UserRole = { 'admin' : null } |
  { 'user' : null } |
  { 'guest' : null };
export interface _SERVICE {
  'assignRole' : ActorMethod<[Principal, UserRole], undefined>,
  'getApprovalStatus' : ActorMethod<[Principal], ApprovalStatus>,
  'getCurrentUserApprovalStatus' : ActorMethod<[], ApprovalStatus>,
  'getCurrentUserRole' : ActorMethod<[], UserRole>,
  'getGameStartCount' : ActorMethod<[], bigint>,
  'getLeaderboard' : ActorMethod<[], Array<ScoreEntry>>,
  'getTopScores' : ActorMethod<[bigint], Array<ScoreEntry>>,
  'getUserHighScore' : ActorMethod<[Principal], [] | [bigint]>,
  'getUserProfile' : ActorMethod<[], [] | [UserProfile]>,
  'getUserScores' : ActorMethod<[Principal], Array<ScoreEntry>>,
  'incrementGameStartCount' : ActorMethod<[], undefined>,
  'initializeAuth' : ActorMethod<[], undefined>,
  'isCurrentUserAdmin' : ActorMethod<[], boolean>,
  'listUsers' : ActorMethod<[], Array<UserInfo>>,
  'saveScore' : ActorMethod<[bigint], undefined>,
  'saveUserProfile' : ActorMethod<[UserProfile], undefined>,
  'setApproval' : ActorMethod<[Principal, ApprovalStatus], undefined>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
