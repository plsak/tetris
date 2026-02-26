import { type HttpAgentOptions, type ActorConfig, type Agent } from "@dfinity/agent";
import type { Principal } from "@dfinity/principal";
import { CreateActorOptions } from "declarations/backend";
import { _SERVICE } from "declarations/backend/backend.did.d.js";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface UserInfo {
    principal: Principal;
    role: UserRole;
    approval: ApprovalStatus;
}
export interface UserProfile {
    name: string;
}
export interface ScoreEntry {
    principal: Principal;
    displayName: string;
    score: bigint;
    timestamp: Time;
}
export declare const createActor: (canisterId: string | Principal, options?: CreateActorOptions, processError?: (error: unknown) => never) => backendInterface;
export declare const canisterId: string;
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignRole(user: Principal, newRole: UserRole): Promise<void>;
    getApprovalStatus(user: Principal): Promise<ApprovalStatus>;
    getCurrentUserApprovalStatus(): Promise<ApprovalStatus>;
    getCurrentUserRole(): Promise<UserRole>;
    getGameStartCount(): Promise<bigint>;
    getLeaderboard(): Promise<Array<ScoreEntry>>;
    getTopScores(limit: bigint): Promise<Array<ScoreEntry>>;
    getUserHighScore(user: Principal): Promise<bigint | null>;
    getUserProfile(): Promise<UserProfile | null>;
    getUserScores(user: Principal): Promise<Array<ScoreEntry>>;
    incrementGameStartCount(): Promise<void>;
    initializeAuth(): Promise<void>;
    isCurrentUserAdmin(): Promise<boolean>;
    listUsers(): Promise<Array<UserInfo>>;
    saveScore(score: bigint): Promise<void>;
    saveUserProfile(profile: UserProfile): Promise<void>;
    setApproval(user: Principal, approval: ApprovalStatus): Promise<void>;
}

