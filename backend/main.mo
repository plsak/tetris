import MultiUserSystem "auth-multi-user/management";
import OrderedMap "mo:base/OrderedMap";
import Principal "mo:base/Principal";
import Debug "mo:base/Debug";
import Text "mo:base/Text";
import Iter "mo:base/Iter";
import Time "mo:base/Time";
import Array "mo:base/Array";

persistent actor Tetris {
    // Initialize the multi-user system state
    let multiUserState = MultiUserSystem.initState();

    // Initialize auth (first caller becomes admin, others become users)
    public shared ({ caller }) func initializeAuth() : async () {
        MultiUserSystem.initializeAuth(multiUserState, caller);
    };

    public query ({ caller }) func getCurrentUserRole() : async MultiUserSystem.UserRole {
        MultiUserSystem.getUserRole(multiUserState, caller);
    };

    public query ({ caller }) func isCurrentUserAdmin() : async Bool {
        MultiUserSystem.isAdmin(multiUserState, caller);
    };

    // Requires admin privilege to execute
    public shared ({ caller }) func assignRole(user : Principal, newRole : MultiUserSystem.UserRole) : async () {
        MultiUserSystem.assignRole(multiUserState, caller, user, newRole);
    };

    // Requires admin privilege to execute
    public shared ({ caller }) func setApproval(user : Principal, approval : MultiUserSystem.ApprovalStatus) : async () {
        MultiUserSystem.setApproval(multiUserState, caller, user, approval);
    };

    public query ({ caller }) func getApprovalStatus(user : Principal) : async MultiUserSystem.ApprovalStatus {
        MultiUserSystem.getApprovalStatus(multiUserState, user);
    };

    public query ({ caller }) func getCurrentUserApprovalStatus() : async MultiUserSystem.ApprovalStatus {
        MultiUserSystem.getApprovalStatus(multiUserState, caller);
    };

    // Requires admin privilege to execute
    public query ({ caller }) func listUsers() : async [MultiUserSystem.UserInfo] {
        MultiUserSystem.listUsers(multiUserState, caller);
    };

    public type UserProfile = {
        name : Text;
        // Other user's metadata if needed
    };

    transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
    var userProfiles = principalMap.empty<UserProfile>();

    public query ({ caller }) func getUserProfile() : async ?UserProfile {
        principalMap.get(userProfiles, caller);
    };

    public shared ({ caller }) func saveUserProfile(profile : UserProfile) : async () {
        // Check if the nickname is already taken by another user
        let filtered = Iter.filter<(Principal, UserProfile)>(
            principalMap.entries(userProfiles),
            func((principal, existingProfile)) {
                principal != caller and Text.equal(existingProfile.name, profile.name);
            },
        );

        switch (filtered.next()) {
            case (?_) {
                Debug.trap("Nickname already taken by another user");
            };
            case null {
                userProfiles := principalMap.put(userProfiles, caller, profile);
            };
        };
    };

    // Score tracking
    public type ScoreEntry = {
        principal : Principal;
        score : Nat;
        timestamp : Time.Time;
        displayName : Text; // New field for nickname or shortened principal
    };

    var scores : [ScoreEntry] = [];

    // Helper function to shorten principal
    private func shortenPrincipal(principal : Principal) : Text {
        let principalText = Principal.toText(principal);
        if (principalText.size() <= 12) {
            return principalText;
        };
        let chars = Text.toArray(principalText);
        let firstPart = Text.fromIter(Array.vals(Array.tabulate<Char>(4, func(i : Nat) : Char { chars[i] })));
        let lastPart = Text.fromIter(Array.vals(Array.tabulate<Char>(4, func(i : Nat) : Char { chars[chars.size() - 4 + i] })));
        firstPart # "..." # lastPart;
    };

    public shared ({ caller }) func saveScore(score : Nat) : async () {
        if (not (MultiUserSystem.hasPermission(multiUserState, caller, #user, false))) {
            Debug.trap("Unauthorized: Only logged-in users can save scores");
        };

        // Get the user's nickname if available
        let displayName = switch (principalMap.get(userProfiles, caller)) {
            case (?profile) { profile.name };
            case null { shortenPrincipal(caller) };
        };

        let newEntry : ScoreEntry = {
            principal = caller;
            score = score;
            timestamp = Time.now();
            displayName = displayName; // Store nickname or shortened principal
        };

        scores := Array.append(scores, [newEntry]);
    };

    public query func getLeaderboard() : async [ScoreEntry] {
        let sorted = Array.sort(
            scores,
            func(a : ScoreEntry, b : ScoreEntry) : { #less; #equal; #greater } {
                if (a.score > b.score) { #less } else if (a.score < b.score) {
                    #greater;
                } else { #equal };
            },
        );
        Array.tabulate(
            if (5 > sorted.size()) sorted.size() else 5,
            func(i : Nat) : ScoreEntry { sorted[i] },
        );
    };

    public query func getUserScores(user : Principal) : async [ScoreEntry] {
        Array.filter(
            scores,
            func(entry : ScoreEntry) : Bool {
                entry.principal == user;
            },
        );
    };

    public query func getTopScores(limit : Nat) : async [ScoreEntry] {
        let sorted = Array.sort(
            scores,
            func(a : ScoreEntry, b : ScoreEntry) : { #less; #equal; #greater } {
                if (a.score > b.score) { #less } else if (a.score < b.score) {
                    #greater;
                } else { #equal };
            },
        );
        Array.tabulate(
            if (limit > sorted.size()) sorted.size() else limit,
            func(i : Nat) : ScoreEntry { sorted[i] },
        );
    };

    public query func getUserHighScore(user : Principal) : async ?Nat {
        let userScores = Array.filter(
            scores,
            func(entry : ScoreEntry) : Bool {
                entry.principal == user;
            },
        );

        if (userScores.size() == 0) {
            return null;
        };

        let sorted = Array.sort(
            userScores,
            func(a : ScoreEntry, b : ScoreEntry) : { #less; #equal; #greater } {
                if (a.score > b.score) { #less } else if (a.score < b.score) {
                    #greater;
                } else { #equal };
            },
        );

        ?sorted[0].score;
    };

    // Game start counter
    var gameStartCount : Nat = 0;

    public func incrementGameStartCount() : async () {
        gameStartCount += 1;
    };

    public query func getGameStartCount() : async Nat {
        gameStartCount;
    };
};

