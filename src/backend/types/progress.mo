import Common "common";

module {
  public type CourseId = Common.CourseId;
  public type LessonId = Common.LessonId;

  public type LessonProgress = {
    userId : Common.UserId;
    lessonId : LessonId;
    courseId : CourseId;
    completed : Bool;
    completedAt : ?Common.Timestamp;
  };

  public type CourseProgress = {
    userId : Common.UserId;
    courseId : CourseId;
    totalLessons : Nat;
    completedLessons : Nat;
    startedAt : Common.Timestamp;
    lastAccessedAt : Common.Timestamp;
  };

  public type ProgressSummary = {
    totalLessonsCompleted : Nat;
    totalCoursesStarted : Nat;
    totalCoursesCompleted : Nat;
    currentStreak : Nat;
    practiceHoursEstimate : Nat;
    overallProgressPercent : Nat;
  };

  public type NextLesson = {
    courseId : CourseId;
    courseTitle : Text;
    lessonId : LessonId;
    lessonTitle : Text;
    difficulty : Common.Difficulty;
  };

  public type UnlockStatus = {
    courseId : CourseId;
    isLocked : Bool;
    reason : ?Text;
  };
};
