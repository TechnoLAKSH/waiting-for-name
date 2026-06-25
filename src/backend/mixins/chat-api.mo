import Principal "mo:core/Principal";
import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types";
import ChatTypes "../types/chat";
import CommonTypes "../types/common";
import ProfileTypes "../types/profile";
import ProgressTypes "../types/progress";
import CourseTypes "../types/course";
import ChatLib "../lib/chat";

mixin (
  histories : Map.Map<Principal, List.List<ChatTypes.ChatMessage>>,
  nextMessageId : { var value : Nat },
  profiles : Map.Map<Principal, ProfileTypes.UserProfile>,
  lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>,
  courseProgress : Map.Map<(Principal, Nat), ProgressTypes.CourseProgress>,
  courses : Map.Map<Nat, CourseTypes.Course>,
  lessons : Map.Map<Nat, CourseTypes.Lesson>,
) {
  public shared ({ caller }) func sendChatMessage(content : Text) : async ChatTypes.ChatMessage {
    // Store the user's message
    let userMessage = ChatLib.addMessage(histories, nextMessageId, caller, #user, content);

    // Get user profile for context
    let profile = profiles.get(caller);

    // Generate AI response with full context
    let aiResponse = await ChatLib.generateAIResponse(content, profile, lessonProgress, courseProgress, courses, lessons, caller);

    // Store the AI's response
    ignore ChatLib.addMessage(histories, nextMessageId, caller, #assistant, aiResponse);

    userMessage;
  };

  public query ({ caller }) func getChatHistory() : async [ChatTypes.ChatMessage] {
    ChatLib.getHistory(histories, caller);
  };

  public shared ({ caller }) func clearChatHistory() : async Bool {
    ChatLib.clearHistory(histories, caller);
  };
};
