import Principal "mo:core/Principal";
import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types";
import AdminTypes "../types/admin";
import AuthTypes "../types/auth";
import ProfileTypes "../types/profile";
import ContactTypes "../types/contact";
import ProgressTypes "../types/progress";
import CourseTypes "../types/course";
import Time "mo:core/Time";
import Int "mo:core/Int";

module {
  public type PlatformStats = AdminTypes.PlatformStats;
  public type UserWithProfile = AdminTypes.UserWithProfile;

  public func getPlatformStats(
    users : Map.Map<Principal, AuthTypes.UserAccount>,
    courses : Map.Map<Nat, CourseTypes.Course>,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
    lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>,
    contactSubmissions : List.List<ContactTypes.ContactSubmission>,
  ) : PlatformStats {
    let totalUsers = users.size();
    let totalCourses = courses.size();
    let totalLessons = lessons.size();
    let totalContactSubmissions = contactSubmissions.size();

    var totalCompletions = 0;
    for ((_, progress) in lessonProgress.entries()) {
      if (progress.completed) {
        totalCompletions += 1;
      };
    };

    var activeUsers = 0;
    let now = Int.abs(Time.now());
    let thirtyDaysAgo = now - 2_592_000_000_000_000 : Nat;
    for ((_, account) in users.entries()) {
      if (account.createdAt > thirtyDaysAgo) {
        activeUsers += 1;
      };
    };

    {
      totalUsers;
      totalCourses;
      totalLessons;
      totalContactSubmissions;
      totalCompletions;
      activeUsers;
    };
  };

  public func getAllUsers(
    users : Map.Map<Principal, AuthTypes.UserAccount>,
    profiles : Map.Map<Principal, ProfileTypes.UserProfile>,
  ) : [UserWithProfile] {
    let result = List.empty<UserWithProfile>();
    for ((_, account) in users.entries()) {
      let profile = profiles.get(account.id);
      result.add({ account; profile });
    };
    result.toArray();
  };

  public func getContactSubmissions(
    submissions : List.List<ContactTypes.ContactSubmission>,
  ) : [ContactTypes.ContactSubmission] {
    submissions.toArray();
  };
};
