import { type HttpAgentOptions, type ActorConfig, type Agent, type ActorSubclass } from "@dfinity/agent";
import type { Principal } from "@dfinity/principal";
import { backend as _backend, createActor as _createActor, canisterId as _canisterId, CreateActorOptions } from "declarations/backend";
import { _SERVICE } from "declarations/backend/backend.did.d.js";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
function some<T>(value: T): Some<T> {
    return {
        __kind__: "Some",
        value: value
    };
}
function none(): None {
    return {
        __kind__: "None"
    };
}
function isNone<T>(option: Option<T>): option is None {
    return option.__kind__ === "None";
}
function isSome<T>(option: Option<T>): option is Some<T> {
    return option.__kind__ === "Some";
}
function unwrap<T>(option: Option<T>): T {
    if (isNone(option)) {
        throw new Error("unwrap: none");
    }
    return option.value;
}
function candid_some<T>(value: T): [T] {
    return [
        value
    ];
}
function candid_none<T>(): [] {
    return [];
}
function record_opt_to_undefined<T>(arg: T | null): T | undefined {
    return arg == null ? undefined : arg;
}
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
export function createActor(canisterId: string | Principal, options?: CreateActorOptions, processError?: (error: unknown) => never): backendInterface {
    const actor = _createActor(canisterId, options);
    return new Backend(actor, processError);
}
export const canisterId = _canisterId;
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
import type { ApprovalStatus as _ApprovalStatus, UserInfo as _UserInfo, UserProfile as _UserProfile, UserRole as _UserRole } from "declarations/backend/backend.did.d.ts";
class Backend implements backendInterface {
    private actor: ActorSubclass<_SERVICE>;
    constructor(actor?: ActorSubclass<_SERVICE>, private processError?: (error: unknown) => never){
        this.actor = actor ?? _backend;
    }
    async assignRole(arg0: Principal, arg1: UserRole): Promise<void> {
        if (this.processError) {
            try {
                const result = await this.actor.assignRole(arg0, to_candid_UserRole_n1(arg1));
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.assignRole(arg0, to_candid_UserRole_n1(arg1));
            return result;
        }
    }
    async getApprovalStatus(arg0: Principal): Promise<ApprovalStatus> {
        if (this.processError) {
            try {
                const result = await this.actor.getApprovalStatus(arg0);
                return from_candid_ApprovalStatus_n3(result);
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getApprovalStatus(arg0);
            return from_candid_ApprovalStatus_n3(result);
        }
    }
    async getCurrentUserApprovalStatus(): Promise<ApprovalStatus> {
        if (this.processError) {
            try {
                const result = await this.actor.getCurrentUserApprovalStatus();
                return from_candid_ApprovalStatus_n3(result);
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getCurrentUserApprovalStatus();
            return from_candid_ApprovalStatus_n3(result);
        }
    }
    async getCurrentUserRole(): Promise<UserRole> {
        if (this.processError) {
            try {
                const result = await this.actor.getCurrentUserRole();
                return from_candid_UserRole_n5(result);
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getCurrentUserRole();
            return from_candid_UserRole_n5(result);
        }
    }
    async getGameStartCount(): Promise<bigint> {
        if (this.processError) {
            try {
                const result = await this.actor.getGameStartCount();
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getGameStartCount();
            return result;
        }
    }
    async getLeaderboard(): Promise<Array<ScoreEntry>> {
        if (this.processError) {
            try {
                const result = await this.actor.getLeaderboard();
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getLeaderboard();
            return result;
        }
    }
    async getTopScores(arg0: bigint): Promise<Array<ScoreEntry>> {
        if (this.processError) {
            try {
                const result = await this.actor.getTopScores(arg0);
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getTopScores(arg0);
            return result;
        }
    }
    async getUserHighScore(arg0: Principal): Promise<bigint | null> {
        if (this.processError) {
            try {
                const result = await this.actor.getUserHighScore(arg0);
                return from_candid_opt_n7(result);
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getUserHighScore(arg0);
            return from_candid_opt_n7(result);
        }
    }
    async getUserProfile(): Promise<UserProfile | null> {
        if (this.processError) {
            try {
                const result = await this.actor.getUserProfile();
                return from_candid_opt_n8(result);
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getUserProfile();
            return from_candid_opt_n8(result);
        }
    }
    async getUserScores(arg0: Principal): Promise<Array<ScoreEntry>> {
        if (this.processError) {
            try {
                const result = await this.actor.getUserScores(arg0);
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.getUserScores(arg0);
            return result;
        }
    }
    async incrementGameStartCount(): Promise<void> {
        if (this.processError) {
            try {
                const result = await this.actor.incrementGameStartCount();
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.incrementGameStartCount();
            return result;
        }
    }
    async initializeAuth(): Promise<void> {
        if (this.processError) {
            try {
                const result = await this.actor.initializeAuth();
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.initializeAuth();
            return result;
        }
    }
    async isCurrentUserAdmin(): Promise<boolean> {
        if (this.processError) {
            try {
                const result = await this.actor.isCurrentUserAdmin();
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.isCurrentUserAdmin();
            return result;
        }
    }
    async listUsers(): Promise<Array<UserInfo>> {
        if (this.processError) {
            try {
                const result = await this.actor.listUsers();
                return from_candid_vec_n9(result);
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.listUsers();
            return from_candid_vec_n9(result);
        }
    }
    async saveScore(arg0: bigint): Promise<void> {
        if (this.processError) {
            try {
                const result = await this.actor.saveScore(arg0);
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.saveScore(arg0);
            return result;
        }
    }
    async saveUserProfile(arg0: UserProfile): Promise<void> {
        if (this.processError) {
            try {
                const result = await this.actor.saveUserProfile(arg0);
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.saveUserProfile(arg0);
            return result;
        }
    }
    async setApproval(arg0: Principal, arg1: ApprovalStatus): Promise<void> {
        if (this.processError) {
            try {
                const result = await this.actor.setApproval(arg0, to_candid_ApprovalStatus_n12(arg1));
                return result;
            } catch (e) {
                this.processError(e);
                throw new Error("unreachable");
            }
        } else {
            const result = await this.actor.setApproval(arg0, to_candid_ApprovalStatus_n12(arg1));
            return result;
        }
    }
}
export const backend: backendInterface = new Backend();
function from_candid_ApprovalStatus_n3(value: _ApprovalStatus): ApprovalStatus {
    return from_candid_variant_n4(value);
}
function from_candid_UserInfo_n10(value: _UserInfo): UserInfo {
    return from_candid_record_n11(value);
}
function from_candid_UserRole_n5(value: _UserRole): UserRole {
    return from_candid_variant_n6(value);
}
function from_candid_opt_n7(value: [] | [bigint]): bigint | null {
    return value.length === 0 ? null : value[0];
}
function from_candid_opt_n8(value: [] | [_UserProfile]): UserProfile | null {
    return value.length === 0 ? null : value[0];
}
function from_candid_record_n11(value: {
    principal: Principal;
    role: _UserRole;
    approval: _ApprovalStatus;
}): {
    principal: Principal;
    role: UserRole;
    approval: ApprovalStatus;
} {
    return {
        principal: value.principal,
        role: from_candid_UserRole_n5(value.role),
        approval: from_candid_ApprovalStatus_n3(value.approval)
    };
}
function from_candid_variant_n4(value: {
    pending: null;
} | {
    approved: null;
} | {
    rejected: null;
}): ApprovalStatus {
    return "pending" in value ? ApprovalStatus.pending : "approved" in value ? ApprovalStatus.approved : "rejected" in value ? ApprovalStatus.rejected : value;
}
function from_candid_variant_n6(value: {
    admin: null;
} | {
    user: null;
} | {
    guest: null;
}): UserRole {
    return "admin" in value ? UserRole.admin : "user" in value ? UserRole.user : "guest" in value ? UserRole.guest : value;
}
function from_candid_vec_n9(value: Array<_UserInfo>): Array<UserInfo> {
    return value.map((x)=>from_candid_UserInfo_n10(x));
}
function to_candid_ApprovalStatus_n12(value: ApprovalStatus): _ApprovalStatus {
    return to_candid_variant_n13(value);
}
function to_candid_UserRole_n1(value: UserRole): _UserRole {
    return to_candid_variant_n2(value);
}
function to_candid_variant_n13(value: ApprovalStatus): {
    pending: null;
} | {
    approved: null;
} | {
    rejected: null;
} {
    return value == ApprovalStatus.pending ? {
        pending: null
    } : value == ApprovalStatus.approved ? {
        approved: null
    } : value == ApprovalStatus.rejected ? {
        rejected: null
    } : value;
}
function to_candid_variant_n2(value: UserRole): {
    admin: null;
} | {
    user: null;
} | {
    guest: null;
} {
    return value == UserRole.admin ? {
        admin: null
    } : value == UserRole.user ? {
        user: null
    } : value == UserRole.guest ? {
        guest: null
    } : value;
}

