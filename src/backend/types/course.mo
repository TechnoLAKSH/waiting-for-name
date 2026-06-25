import Common "common";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type CourseId = Nat;
  public type LessonId = Nat;

  public type Difficulty = Common.Difficulty;

  public type Course = {
    id : CourseId;
    title : Text;
    description : Text;
    difficulty : Difficulty;
    durationMinutes : Nat;
    image : ?Storage.ExternalBlob;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type Lesson = {
    id : LessonId;
    courseId : CourseId;
    title : Text;
    description : Text;
    durationMinutes : Nat;
    video : ?Storage.ExternalBlob;
    videoUrl : ?Text;
    orderIndex : Nat;
    createdAt : Common.Timestamp;
  };

  public type CourseInput = {
    title : Text;
    description : Text;
    difficulty : Difficulty;
    durationMinutes : Nat;
    image : ?Storage.ExternalBlob;
  };

  public type LessonInput = {
    courseId : CourseId;
    title : Text;
    description : Text;
    durationMinutes : Nat;
    video : ?Storage.ExternalBlob;
    videoUrl : ?Text;
    orderIndex : Nat;
  };
};
