import Principal "mo:core/Principal";
import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Types "../types";
import AdminTypes "../types/admin";
import AuthTypes "../types/auth";
import ProfileTypes "../types/profile";
import ContactTypes "../types/contact";
import ProgressTypes "../types/progress";
import CourseTypes "../types/course";
import AuthLib "../lib/auth";
import AdminLib "../lib/admin";

mixin (
  users : Map.Map<Principal, AuthTypes.UserAccount>,
  profiles : Map.Map<Principal, ProfileTypes.UserProfile>,
  courses : Map.Map<Nat, CourseTypes.Course>,
  lessons : Map.Map<Nat, CourseTypes.Lesson>,
  lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>,
  contactSubmissions : List.List<ContactTypes.ContactSubmission>,
) {
  public shared ({ caller }) func getPlatformStats() : async AdminTypes.PlatformStats {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Admin access required");
    };
    AdminLib.getPlatformStats(users, courses, lessons, lessonProgress, contactSubmissions);
  };

  public shared ({ caller }) func getAllUsers() : async [AdminTypes.UserWithProfile] {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Admin access required");
    };
    AdminLib.getAllUsers(users, profiles);
  };

  public shared ({ caller }) func getContactSubmissions() : async [ContactTypes.ContactSubmission] {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Admin access required");
    };
    AdminLib.getContactSubmissions(contactSubmissions);
  };
};
