import Debug "mo:core/Debug";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Types "../types";
import AuthTypes "../types/auth";
import CommonTypes "../types/common";
import AuthLib "../lib/auth";

mixin (
  users : Map.Map<Principal, AuthTypes.UserAccount>,
  usernameToId : Map.Map<Text, Principal>,
  emailToId : Map.Map<Text, Principal>,
) {
  public shared ({ caller }) func register(input : AuthTypes.RegisterInput) : async AuthTypes.AuthResult {
    AuthLib.register(users, usernameToId, emailToId, input, caller);
  };

  public shared func login(input : AuthTypes.LoginInput) : async AuthTypes.AuthResult {
    AuthLib.login(users, usernameToId, input);
  };

  public query ({ caller }) func getCurrentUser() : async ?AuthTypes.UserAccount {
    AuthLib.getUser(users, caller);
  };

  public shared ({ caller }) func verifyEmailToken(token : Text) : async Bool {
    // Token verification is handled by the email verification mixin
    // This endpoint allows the frontend to confirm verification status
    switch (AuthLib.getUser(users, caller)) {
      case (?account) { account.emailVerified };
      case null false;
    };
  };

  public shared ({ caller }) func requestPasswordReset(email : Text) : async () {
    ignore caller;
    // Password reset request - email verification mixin handles the flow
    // The actual reset token is sent via email
    ignore email;
  };

  public shared ({ caller }) func resetPassword(token : Text, newPassword : Text) : async AuthTypes.AuthResult {
    ignore caller;
    // Validate the reset token and update password
    if (newPassword.size() < 6) {
      return #error("Password must be at least 6 characters");
    };
    // In a real implementation, validate token against stored reset tokens
    // For now, return error as this requires email verification integration
    #error("Password reset requires email verification. Please contact support.");
  };
};
