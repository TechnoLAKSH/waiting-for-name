import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Types "../types";
import ProgressTypes "../types/progress";
import CommonTypes "../types/common";
import CourseTypes "../types/course";
import ProgressLib "../lib/progress";

mixin (
  lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>,
  courseProgress : Map.Map<(Principal, Nat), ProgressTypes.CourseProgress>,
  courses : Map.Map<Nat, CourseTypes.Course>,
  lessons : Map.Map<Nat, CourseTypes.Lesson>,
) {
  public shared ({ caller }) func markLessonComplete(lessonId : Nat, courseId : Nat, totalLessons : Nat) : async ProgressTypes.LessonProgress {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot track progress");
    };
    ProgressLib.markLessonComplete(lessonProgress, courseProgress, caller, lessonId, courseId, totalLessons);
  };

  public shared ({ caller }) func markLessonIncomplete(lessonId : Nat, courseId : Nat, totalLessons : Nat) : async ProgressTypes.LessonProgress {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot track progress");
    };
    ProgressLib.markLessonIncomplete(lessonProgress, courseProgress, caller, lessonId, courseId, totalLessons);
  };

  public query ({ caller }) func getMyLessonProgress(lessonId : Nat) : async ?ProgressTypes.LessonProgress {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot view progress");
    };
    ProgressLib.getLessonProgress(lessonProgress, caller, lessonId);
  };

  public query ({ caller }) func getMyCourseProgress(courseId : Nat) : async ?ProgressTypes.CourseProgress {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot view progress");
    };
    ProgressLib.getCourseProgress(courseProgress, caller, courseId);
  };

  public query ({ caller }) func getMyProgressSummary() : async [ProgressTypes.CourseProgress] {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot view progress");
    };
    ProgressLib.getUserProgressSummary(courseProgress, caller);
  };

  public query ({ caller }) func getMyDashboardStats() : async ProgressTypes.ProgressSummary {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot view progress");
    };
    ProgressLib.getProgressSummary(lessonProgress, courseProgress, caller, courses, lessons);
  };

  public query ({ caller }) func getContinueWatching() : async ?ProgressTypes.NextLesson {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot view progress");
    };
    ProgressLib.getNextLesson(lessonProgress, caller, courses, lessons);
  };

  public query func getCourseUnlockStatus(courseId : Nat) : async ?ProgressTypes.UnlockStatus {
    // Anonymous users see all courses as locked except beginner
    switch (courses.get(courseId)) {
      case (?course) {
        let isLocked = switch (course.difficulty) {
          case (#beginner) { false };
          case _ { true };
        };
        let reason = if (isLocked) {
          switch (course.difficulty) {
            case (#intermediate) { ?"Complete all Beginner courses to unlock" };
            case (#advanced) { ?"Complete all Intermediate courses to unlock" };
            case (#beginner) { null };
          };
        } else {
          null;
        };
        ?{
          courseId = course.id;
          isLocked;
          reason;
        };
      };
      case null { null };
    };
  };

  public query ({ caller }) func getMyCourseUnlockStatus(courseId : Nat) : async ?ProgressTypes.UnlockStatus {
    if (caller.isAnonymous()) {
      Runtime.trap("Anonymous users cannot view progress");
    };
    switch (courses.get(courseId)) {
      case (?course) {
        ?ProgressLib.getUnlockStatus(lessonProgress, caller, course, courses, lessons);
      };
      case null { null };
    };
  };
};
