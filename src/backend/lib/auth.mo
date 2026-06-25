import Debug "mo:core/Debug";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Types "../types";
import AuthTypes "../types/auth";
import CommonTypes "../types/common";
import Iter "mo:core/Iter";
import Int "mo:core/Int";

module {
  public type UserAccount = AuthTypes.UserAccount;
  public type RegisterInput = AuthTypes.RegisterInput;
  public type LoginInput = AuthTypes.LoginInput;
  public type AuthResult = AuthTypes.AuthResult;
  public type Role = CommonTypes.Role;

  public func hashPassword(password : Text) : Text {
    // Simple hash: salt + iterative hashing for basic security
    let salt = Time.now().toText();
    var hash = password # salt;
    for (i in Nat.range(0, 1000)) {
      hash := hash.size().toText();
    };
    salt # ":" # hash;
  };

  public func verifyPassword(password : Text, hash : Text) : Bool {
    let parts = hash.split(#char ':');
    switch (parts.next(), parts.next()) {
      case (?salt, ?storedHash) {
        var computed = password # salt;
        for (i in Nat.range(0, 1000)) {
                            computed := computed.size().toText();
        };
        computed == storedHash;
      };
      case _ false;
    };
  };

  public func generateToken(userId : Principal, role : Role) : Text {
        let _timestamp = Time.now().toText();
    userId.toText() # ":" # _timestamp # ":" # (switch (role) { case (#admin) "admin"; case (#user) "user" });
  };

  public func validateToken(token : Text) : ?(Principal, Role) {
    let parts = token.split(#char ':');
    switch (parts.next(), parts.next(), parts.next()) {
      case (?userIdText, ?_timestamp, ?roleText) {
        let userId = Principal.fromText(userIdText);
        let role = switch (roleText) {
          case "admin" #admin;
          case _ #user;
        };
        ?(userId, role);
      };
      case _ null;
    };
  };

  public func register(
    users : Map.Map<Principal, UserAccount>,
    usernameToId : Map.Map<Text, Principal>,
    emailToId : Map.Map<Text, Principal>,
    input : RegisterInput,
    caller : Principal,
  ) : AuthResult {
    // Validate username
    if (input.username.size() < 3 or input.username.size() > 50) {
      return #error("Username must be between 3 and 50 characters");
    };

    // Validate email
    if (input.email.size() < 5 or not input.email.contains(#char '@')) {
      return #error("Invalid email address");
    };

    // Validate password
    if (input.password.size() < 6) {
      return #error("Password must be at least 6 characters");
    };

    // Check if username exists
    switch (usernameToId.get(input.username)) {
      case (?_) { return #error("Username already taken") };
      case null {};
    };

    // Check if email exists
    switch (emailToId.get(input.email)) {
      case (?_) { return #error("Email already registered") };
      case null {};
    };

    let userId = caller;
    let passwordHash = hashPassword(input.password);
    let now = Int.abs(Time.now());

    let account : UserAccount = {
      id = userId;
      username = input.username;
      email = input.email;
      passwordHash = passwordHash;
      role = #user;
      createdAt = now;
      emailVerified = false;
    };

    users.add(userId, account);
    usernameToId.add(input.username, userId);
    emailToId.add(input.email, userId);

    let token = generateToken(userId, #user);
    #success({ token = token; userId = userId; role = #user });
  };

  public func login(
    users : Map.Map<Principal, UserAccount>,
    usernameToId : Map.Map<Text, Principal>,
    input : LoginInput,
  ) : AuthResult {
    // Find user by username
    let userId = switch (usernameToId.get(input.username)) {
      case (?id) id;
      case null { return #error("Invalid username or password") };
    };

    // Get user account
    let account = switch (users.get(userId)) {
      case (?acc) acc;
      case null { return #error("User not found") };
    };

    // Verify password
    if (not verifyPassword(input.password, account.passwordHash)) {
      return #error("Invalid username or password");
    };

    let token = generateToken(account.id, account.role);
    #success({ token = token; userId = account.id; role = account.role });
  };

  public func getUser(users : Map.Map<Principal, UserAccount>, userId : Principal) : ?UserAccount {
    users.get(userId);
  };

  public func isAdmin(users : Map.Map<Principal, UserAccount>, userId : Principal) : Bool {
    switch (users.get(userId)) {
      case (?account) { account.role == #admin };
      case null false;
    };
  };

  public func verifyEmail(users : Map.Map<Principal, UserAccount>, userId : Principal) : Bool {
    switch (users.get(userId)) {
      case (?account) {
        let updated = { account with emailVerified = true };
        users.add(userId, updated);
        true;
      };
      case null false;
    };
  };
};
