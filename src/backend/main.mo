import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinViews "mo:caffeineai-data-viewer/MixinViews";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import MixinEmailVerification "mo:caffeineai-email-verification/verificationMixin";
import VerifiedEmails "mo:caffeineai-email-verification/verifiedEmails";
import EmailClient "mo:caffeineai-email/emailClient";
import Types "types";
import AuthTypes "types/auth";
import ProfileTypes "types/profile";
import CourseTypes "types/course";
import ProgressTypes "types/progress";
import ChatTypes "types/chat";
import ContactTypes "types/contact";
import AuthLib "lib/auth";
import ProfileLib "lib/profile";
import CourseLib "lib/course";
import ProgressLib "lib/progress";
import ChatLib "lib/chat";
import ContactLib "lib/contact";
import AuthMixin "mixins/auth-api";
import ProfileMixin "mixins/profile-api";
import CourseMixin "mixins/course-api";
import ProgressMixin "mixins/progress-api";
import ChatMixin "mixins/chat-api";
import ContactMixin "mixins/contact-api";
import AdminTypes "types/admin";
import AdminLib "lib/admin";
import AdminMixin "mixins/admin-api";

actor {
  // Stable state declarations (types only, no initializers)
  let users : Map.Map<Principal, AuthTypes.UserAccount>;
  let usernameToId : Map.Map<Text, Principal>;
  let emailToId : Map.Map<Text, Principal>;
  let profiles : Map.Map<Principal, ProfileTypes.UserProfile>;
  let courses : Map.Map<Nat, CourseTypes.Course>;
  let lessons : Map.Map<Nat, CourseTypes.Lesson>;
  let lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>;
  let courseProgress : Map.Map<(Principal, Nat), ProgressTypes.CourseProgress>;
  let chatHistories : Map.Map<Principal, List.List<ChatTypes.ChatMessage>>;
  let contactSubmissions : List.List<ContactTypes.ContactSubmission>;
  let nextCourseId : { var value : Nat };
  let nextLessonId : { var value : Nat };
  let nextMessageId : { var value : Nat };
  let nextSubmissionId : { var value : Nat };

  // Email verification state
  let verifiedEmails : VerifiedEmails.State;

  // Include platform mixins
  include MixinViews();
  include MixinObjectStorage();
  include MixinEmailVerification(verifiedEmails);

  // Include domain mixins
  include AuthMixin(users, usernameToId, emailToId);
  include ProfileMixin(profiles);
  include CourseMixin(users, courses, lessons, nextCourseId, nextLessonId);
  include ProgressMixin(lessonProgress, courseProgress, courses, lessons);
  include ChatMixin(chatHistories, nextMessageId, profiles, lessonProgress, courseProgress, courses, lessons);
  include ContactMixin(contactSubmissions, nextSubmissionId);
  include AdminMixin(users, profiles, courses, lessons, lessonProgress, contactSubmissions);

  stable var seeded : Bool;
};
