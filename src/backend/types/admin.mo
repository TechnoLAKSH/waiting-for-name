import Common "common";
import AuthTypes "auth";
import ProfileTypes "profile";
import ContactTypes "contact";

module {
  public type PlatformStats = {
    totalUsers : Nat;
    totalCourses : Nat;
    totalLessons : Nat;
    totalContactSubmissions : Nat;
    totalCompletions : Nat;
    activeUsers : Nat;
  };

  public type UserWithProfile = {
    account : AuthTypes.UserAccount;
    profile : ?ProfileTypes.UserProfile;
  };
};
