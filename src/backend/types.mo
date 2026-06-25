import Common "types/common";
import Auth "types/auth";
import Profile "types/profile";
import Course "types/course";
import Progress "types/progress";
import Chat "types/chat";
import Contact "types/contact";

module {
  public type UserId = Common.UserId;
  public type Timestamp = Common.Timestamp;
  public type Email = Common.Email;
  public type Username = Common.Username;
  public type Gender = Common.Gender;
  public type FitnessGoal = Common.FitnessGoal;
  public type YogaExperience = Common.YogaExperience;
  public type DailyPracticeTime = Common.DailyPracticeTime;
  public type Role = Common.Role;

  public type UserAccount = Auth.UserAccount;
  public type LoginInput = Auth.LoginInput;
  public type RegisterInput = Auth.RegisterInput;
  public type AuthResult = Auth.AuthResult;

  public type UserProfile = Profile.UserProfile;
  public type ProfileInput = Profile.ProfileInput;

  public type Course = Course.Course;
  public type Lesson = Course.Lesson;
  public type CourseInput = Course.CourseInput;
  public type LessonInput = Course.LessonInput;
  public type Difficulty = Course.Difficulty;

  public type LessonProgress = Progress.LessonProgress;
  public type CourseProgress = Progress.CourseProgress;

  public type ChatMessage = Chat.ChatMessage;
  public type ChatHistory = Chat.ChatHistory;

  public type ContactSubmission = Contact.ContactSubmission;
  public type ContactFormInput = Contact.ContactFormInput;
};
