import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Types "../types";
import CourseTypes "../types/course";
import CommonTypes "../types/common";
import CourseLib "../lib/course";
import Iter "mo:core/Iter";
import AuthLib "../lib/auth";
import AuthTypes "../types/auth";

mixin (
  users : Map.Map<Principal, AuthTypes.UserAccount>,
  courses : Map.Map<Nat, CourseTypes.Course>,
  lessons : Map.Map<Nat, CourseTypes.Lesson>,
  nextCourseId : { var value : Nat },
  nextLessonId : { var value : Nat },
) {
  // Public course catalog (no auth required)
  public query func listCourses() : async [CourseTypes.Course] {
    CourseLib.listCourses(courses)
  };

  public query func listCoursesByDifficulty(difficulty : CourseTypes.Difficulty) : async [CourseTypes.Course] {
    CourseLib.listCoursesByDifficulty(courses, difficulty)
  };

  public query func getCourse(courseId : Nat) : async ?CourseTypes.Course {
    CourseLib.getCourse(courses, courseId)
  };

  public query func listLessons(courseId : Nat) : async [CourseTypes.Lesson] {
    CourseLib.listLessonsForCourse(lessons, courseId)
  };

  public query func getLesson(lessonId : Nat) : async ?CourseTypes.Lesson {
    CourseLib.getLesson(lessons, lessonId)
  };

  // Admin-only course management
  public shared ({ caller }) func createCourse(input : CourseTypes.CourseInput) : async CourseTypes.Course {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Only admins can create courses");
    };
    CourseLib.createCourse(courses, nextCourseId, input)
  };

  public shared ({ caller }) func updateCourse(courseId : Nat, input : CourseTypes.CourseInput) : async ?CourseTypes.Course {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Only admins can update courses");
    };
    CourseLib.updateCourse(courses, courseId, input)
  };

  public shared ({ caller }) func deleteCourse(courseId : Nat) : async Bool {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };
    CourseLib.deleteCourse(courses, lessons, courseId)
  };

  public shared ({ caller }) func createLesson(input : CourseTypes.LessonInput) : async CourseTypes.Lesson {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Only admins can create lessons");
    };
    CourseLib.createLesson(lessons, nextLessonId, input)
  };

  public shared ({ caller }) func updateLesson(lessonId : Nat, input : CourseTypes.LessonInput) : async ?CourseTypes.Lesson {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Only admins can update lessons");
    };
    CourseLib.updateLesson(lessons, lessonId, input)
  };

  public shared ({ caller }) func deleteLesson(lessonId : Nat) : async Bool {
    if (not AuthLib.isAdmin(users, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete lessons");
    };
    CourseLib.deleteLesson(lessons, lessonId)
  };
};
