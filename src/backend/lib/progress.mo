import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Types "../types";
import ProgressTypes "../types/progress";
import CommonTypes "../types/common";
import CourseTypes "../types/course";
import List "mo:core/List";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Int "mo:core/Int";

module {
  public type LessonProgress = ProgressTypes.LessonProgress;
  public type CourseProgress = ProgressTypes.CourseProgress;
  public type ProgressSummary = ProgressTypes.ProgressSummary;
  public type NextLesson = ProgressTypes.NextLesson;
  public type UnlockStatus = ProgressTypes.UnlockStatus;

  func compareKey(a : (Principal, Nat), b : (Principal, Nat)) : Order.Order {
    if (Principal.compare(a.0, b.0) == #equal) {
      Nat.compare(a.1, b.1)
    } else {
      Principal.compare(a.0, b.0)
    }
  };

  func countCompletedLessons(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    userId : Principal,
    courseId : Nat,
  ) : Nat {
    var count = 0;
    for ((key, prog) in lessonProgress.entries()) {
      if (Principal.equal(key.0, userId) and prog.courseId == courseId and prog.completed) {
        count += 1;
      };
    };
    count;
  };

  func countLessonsForCourse(lessons : Map.Map<Nat, CourseTypes.Lesson>, courseId : Nat) : Nat {
    var count = 0;
    for ((_, lesson) in lessons.entries()) {
      if (lesson.courseId == courseId) {
        count += 1;
      };
    };
    count;
  };

  func isCourseCompleted(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    userId : Principal,
    courseId : Nat,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
  ) : Bool {
    let total = countLessonsForCourse(lessons, courseId);
    let completed = countCompletedLessons(lessonProgress, userId, courseId);
    total > 0 and completed >= total;
  };

  func isDifficultyCompleted(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    userId : Principal,
    difficulty : CommonTypes.Difficulty,
    _courses : Map.Map<Nat, CourseTypes.Course>,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
  ) : Bool {
    var allCompleted = true;
    for ((_, course) in _courses.entries()) {
      if (course.difficulty == difficulty) {
        if (not isCourseCompleted(lessonProgress, userId, course.id, lessons)) {
          allCompleted := false;
        };
      };
    };
    allCompleted;
  };

  public func getUnlockStatus(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    userId : Principal,
    course : CourseTypes.Course,
    _courses : Map.Map<Nat, CourseTypes.Course>,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
  ) : UnlockStatus {
    let isLocked = switch (course.difficulty) {
      case (#beginner) { false };
      case (#intermediate) {
        not isDifficultyCompleted(lessonProgress, userId, #beginner, _courses, lessons);
      };
      case (#advanced) {
        not isDifficultyCompleted(lessonProgress, userId, #intermediate, _courses, lessons);
      };
    };
    let reason = if (isLocked) {
      switch (course.difficulty) {
        case (#beginner) { null };
        case (#intermediate) { ?"Complete all Beginner courses to unlock" };
        case (#advanced) { ?"Complete all Intermediate courses to unlock" };
      };
    } else {
      null;
    };
    {
      courseId = course.id;
      isLocked;
      reason;
    };
  };

  public func getProgressSummary(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    courseProgress : Map.Map<(Principal, Nat), CourseProgress>,
    userId : Principal,
    courses : Map.Map<Nat, CourseTypes.Course>,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
  ) : ProgressSummary {
    var totalLessonsCompleted = 0;
    var totalCoursesStarted = 0;
    var totalCoursesCompleted = 0;
    var practiceMinutes = 0;

    for ((key, prog) in courseProgress.entries()) {
      if (Principal.equal(key.0, userId)) {
        totalCoursesStarted += 1;
        let totalLessons = countLessonsForCourse(lessons, key.1);
        if (prog.completedLessons >= totalLessons and totalLessons > 0) {
          totalCoursesCompleted += 1;
        };
      };
    };

    for ((key, prog) in lessonProgress.entries()) {
      if (Principal.equal(key.0, userId) and prog.completed) {
        totalLessonsCompleted += 1;
        switch (lessons.get(prog.lessonId)) {
          case (?lesson) { practiceMinutes += lesson.durationMinutes };
          case null {};
        };
      };
    };

    let totalLessons = lessons.entries().toArray().size();
    let overallPercent = if (totalLessons > 0) {
      (totalLessonsCompleted * 100) / totalLessons;
    } else {
      0;
    };

    {
      totalLessonsCompleted;
      totalCoursesStarted;
      totalCoursesCompleted;
      currentStreak = 0;
      practiceHoursEstimate = practiceMinutes / 60;
      overallProgressPercent = overallPercent;
    };
  };

  public func getNextLesson(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    userId : Principal,
    courses : Map.Map<Nat, CourseTypes.Course>,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
  ) : ?NextLesson {
    let courseList = courses.entries().toArray();
    let sortedCourses = courseList.sort(
      func(a, b) { Nat.compare(a.0, b.0) },
    );

    for ((_, course) in sortedCourses.vals()) {
      let unlockStatus = getUnlockStatus(lessonProgress, userId, course, courses, lessons);
      if (not unlockStatus.isLocked) {
        let courseLessons = Iter.toArray(
          lessons.entries().filter(func((_, l)) { l.courseId == course.id }).map(
            func((_, l)) { l },
          )
        );
        let sortedLessons = courseLessons.sort(
          func(a, b) { Nat.compare(a.orderIndex, b.orderIndex) },
        );

        for (lesson in sortedLessons.vals()) {
          let isComplete = switch (lessonProgress.get(compareKey, (userId, lesson.id))) {
            case (?prog) { prog.completed };
            case null { false };
          };
          if (not isComplete) {
            return ?{
              courseId = course.id;
              courseTitle = course.title;
              lessonId = lesson.id;
              lessonTitle = lesson.title;
              difficulty = course.difficulty;
            };
          };
        };
      };
    };

    null;
  };

  public func markLessonComplete(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    courseProgress : Map.Map<(Principal, Nat), CourseProgress>,
    userId : Principal,
    lessonId : Nat,
    courseId : Nat,
    totalLessons : Nat,
  ) : LessonProgress {
    let now = Int.abs(Time.now());
    let key = (userId, lessonId);
    let progress : LessonProgress = {
      userId;
      lessonId;
      courseId;
      completed = true;
      completedAt = ?now;
    };
    lessonProgress.add(compareKey, key, progress);

    // Update course progress
    let courseKey = (userId, courseId);
    let existing = courseProgress.get(compareKey, courseKey);
    let completedCount = countCompletedLessons(lessonProgress, userId, courseId);
    let courseProg : CourseProgress = switch (existing) {
      case (?cp) {
        {
          cp with
          completedLessons = completedCount;
          lastAccessedAt = now;
        };
      };
      case null {
        {
          userId;
          courseId;
          totalLessons;
          completedLessons = completedCount;
          startedAt = now;
          lastAccessedAt = now;
        };
      };
    };
    courseProgress.add(compareKey, courseKey, courseProg);
    progress;
  };

  public func markLessonIncomplete(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    courseProgress : Map.Map<(Principal, Nat), CourseProgress>,
    userId : Principal,
    lessonId : Nat,
    courseId : Nat,
    totalLessons : Nat,
  ) : LessonProgress {
    let now = Int.abs(Time.now());
    let key = (userId, lessonId);
    let progress : LessonProgress = {
      userId;
      lessonId;
      courseId;
      completed = false;
      completedAt = null;
    };
    lessonProgress.add(compareKey, key, progress);

    // Update course progress
    let courseKey = (userId, courseId);
    let existing = courseProgress.get(compareKey, courseKey);
    let completedCount = countCompletedLessons(lessonProgress, userId, courseId);
    let courseProg : CourseProgress = switch (existing) {
      case (?cp) {
        {
          cp with
          completedLessons = completedCount;
          lastAccessedAt = now;
        };
      };
      case null {
        {
          userId;
          courseId;
          totalLessons;
          completedLessons = completedCount;
          startedAt = now;
          lastAccessedAt = now;
        };
      };
    };
    courseProgress.add(compareKey, courseKey, courseProg);
    progress;
  };

  public func getLessonProgress(
    lessonProgress : Map.Map<(Principal, Nat), LessonProgress>,
    userId : Principal,
    lessonId : Nat,
  ) : ?LessonProgress {
    lessonProgress.get(compareKey, (userId, lessonId));
  };

  public func getCourseProgress(
    courseProgress : Map.Map<(Principal, Nat), CourseProgress>,
    userId : Principal,
    courseId : Nat,
  ) : ?CourseProgress {
    courseProgress.get(compareKey, (userId, courseId));
  };

  public func getUserProgressSummary(
    courseProgress : Map.Map<(Principal, Nat), CourseProgress>,
    userId : Principal,
  ) : [CourseProgress] {
    let result = List.empty<CourseProgress>();
    for ((key, prog) in courseProgress.entries()) {
      if (Principal.equal(key.0, userId)) {
        result.add(prog);
      };
    };
    result.toArray();
  };
};
