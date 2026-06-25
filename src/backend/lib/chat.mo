import Principal "mo:core/Principal";
import Time "mo:core/Time";
import List "mo:core/List";
import Types "../types";
import ChatTypes "../types/chat";
import CommonTypes "../types/common";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import ProgressTypes "../types/progress";
import CourseTypes "../types/course";

module {
  public type ChatMessage = ChatTypes.ChatMessage;
  public type ChatHistory = ChatTypes.ChatHistory;

  public func addMessage(
    histories : Map.Map<Principal, List.List<ChatMessage>>,
    nextMessageId : { var value : Nat },
    userId : Principal,
    role : { #user; #assistant },
    content : Text,
  ) : ChatMessage {
    let message : ChatMessage = {
      id = nextMessageId.value;
      userId = userId;
      role = role;
      content = content;
      timestamp = Int.abs(Time.now());
    };
    nextMessageId.value += 1;

    switch (histories.get(userId)) {
      case (?userHistory) {
        userHistory.add(message);
      };
      case null {
        let newHistory = List.empty<ChatMessage>();
        newHistory.add(message);
        histories.add(userId, newHistory);
      };
    };

    message;
  };

  public func getHistory(
    histories : Map.Map<Principal, List.List<ChatMessage>>,
    userId : Principal,
  ) : [ChatMessage] {
    switch (histories.get(userId)) {
      case (?userHistory) { userHistory.toArray() };
      case null { [] };
    };
  };

  public func clearHistory(
    histories : Map.Map<Principal, List.List<ChatMessage>>,
    _userId : Principal,
  ) : Bool {
    switch (histories.get(_userId)) {
      case (?userHistory) {
        userHistory.clear();
        true;
      };
      case null { false };
    };
  };

  public func generateAIResponse(
    userMessage : Text,
    profile : ?Types.UserProfile,
    lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>,
    courseProgress : Map.Map<(Principal, Nat), ProgressTypes.CourseProgress>,
    courses : Map.Map<Nat, CourseTypes.Course>,
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
    userId : Principal,
  ) : async Text {
    let lowerMessage = userMessage;

    // Get user's completed lessons
    let completedLessons = getCompletedLessons(lessonProgress, userId);
    let totalLessons = lessons.size();
    let completedCount = completedLessons.size();

    // Get user's course progress
    let _userCourseProgress = getUserCourseProgress(courseProgress, userId);

    // Get next uncompleted lesson
    let nextLesson = findNextUncompletedLesson(lessons, completedLessons, userId);

    // Check for specific intents
    if (Text.contains(lowerMessage, #text "next lesson") or Text.contains(lowerMessage, #text "what should i do next") or Text.contains(lowerMessage, #text "continue")) {
      switch (nextLesson) {
        case (?lesson) {
          switch (courses.get(lesson.courseId)) {
            case (?course) {
              return "Your next lesson is \"" # lesson.title # "\" in the " # course.title # " course. It's a " # difficultyToText(course.difficulty) # " level lesson that takes about " # lesson.durationMinutes.toText() # " minutes. Would you like to start it now?";
            };
            case null {};
          };
        };
        case null {};
      };
      return "Congratulations! You've completed all available lessons. Would you like to revisit a favorite course or explore a new practice?";
    };

    if (Text.contains(lowerMessage, #text "recommend") or Text.contains(lowerMessage, #text "suggest") or Text.contains(lowerMessage, #text "what course")) {
      switch (profile) {
        case (?p) {
          let experience = p.yogaExperience;
          let goal = p.fitnessGoal;
          let recommendations = getRecommendations(courses, experience, goal);
          if (recommendations.size() > 0) {
            var response = "Based on your profile, I recommend these courses:\n\n";
            for (rec in recommendations.vals()) {
              response #= "• " # rec # "\n";
            };
            response #= "\nThese align with your experience level and fitness goals. Would you like more details about any of them?";
            return response;
          };
        };
        case null {};
      };
      return "I'd love to give you personalized recommendations! Please complete your profile with your yoga experience and fitness goals so I can suggest the best courses for you.";
    };

    if (Text.contains(lowerMessage, #text "routine") or Text.contains(lowerMessage, #text "practice") or Text.contains(lowerMessage, #text "daily")) {
      switch (profile) {
        case (?p) {
          let routine = suggestRoutine(p.fitnessGoal, p.dailyPracticeTime);
          return routine;
        };
        case null {};
      };
      return "To suggest a personalized routine, please complete your profile with your fitness goal and daily practice time. In the meantime, try starting with 10 minutes of gentle stretching and deep breathing.";
    };

    if (Text.contains(lowerMessage, #text "progress") or Text.contains(lowerMessage, #text "how am i doing")) {
      let percent = if (totalLessons > 0) { (completedCount * 100) / totalLessons } else { 0 };
      return "You've completed " # completedCount.toText() # " out of " # totalLessons.toText() # " lessons (" # percent.toText() # "%). Keep up the great work! Consistency is key in yoga practice.";
    };

    if (Text.contains(lowerMessage, #text "beginner") or Text.contains(lowerMessage, #text "start") or Text.contains(lowerMessage, #text "new to yoga")) {
      return "Welcome to your yoga journey! As a beginner, I recommend starting with our Beginner Yoga course. Focus on learning basic poses like Mountain Pose, Downward Dog, and Child's Pose. Remember to breathe deeply and never force a pose. Start with 15-20 minute sessions and gradually increase. Would you like me to suggest your first lesson?";
    };

    if (Text.contains(lowerMessage, #text "intermediate") or Text.contains(lowerMessage, #text "advance")) {
      return "Great that you're looking to deepen your practice! Intermediate yoga builds on foundational poses with more challenging variations, longer holds, and pranayama techniques. Make sure you've mastered the basics first. Would you like me to check your progress and suggest the next step?";
    };

    if (Text.contains(lowerMessage, #text "flexibility") or Text.contains(lowerMessage, #text "stretch")) {
      return "For flexibility, focus on poses like Forward Folds, Pigeon Pose, Butterfly Stretch, and Seated Straddle. Hold each pose for 30-60 seconds and breathe deeply. Consistency is key—just 10-15 minutes daily can make a big difference. Would you like a full flexibility routine?";
    };

    if (Text.contains(lowerMessage, #text "strength") or Text.contains(lowerMessage, #text "strong")) {
      return "For strength building, try poses like Plank, Warrior I & II, Chair Pose, and Boat Pose. Hold each pose for 30-45 seconds and repeat 2-3 times. These poses engage major muscle groups while maintaining mindful breathing. Would you like a strength-focused routine?";
    };

    if (Text.contains(lowerMessage, #text "stress") or Text.contains(lowerMessage, #text "relax") or Text.contains(lowerMessage, #text "calm")) {
      return "For stress relief and relaxation, I recommend gentle poses like Child's Pose, Legs-Up-The-Wall, Corpse Pose (Savasana), and gentle Cat-Cow stretches. Focus on deep belly breathing and hold each pose for 1-2 minutes. A 10-minute evening routine can greatly improve sleep quality.";
    };

    if (Text.contains(lowerMessage, #text "weight") or Text.contains(lowerMessage, #text "lose weight")) {
      return "Yoga supports weight management through mindful movement, stress reduction, and building lean muscle. Focus on dynamic flows like Sun Salutations, Warrior sequences, and Core work. Combine with a balanced diet and consistent practice. Remember, sustainable progress matters more than quick results.";
    };

    if (Text.contains(lowerMessage, #text "breath") or Text.contains(lowerMessage, #text "pranayama")) {
      return "Pranayama (breath control) is foundational to yoga. Start with simple techniques: \n1. Deep Belly Breathing - inhale deeply into your belly for 4 counts, exhale for 6 counts\n2. Box Breathing - inhale 4, hold 4, exhale 4, hold 4\n3. Alternate Nostril Breathing - balances energy and calms the mind\n\nPractice for 5-10 minutes daily. Would you like guidance on a specific technique?";
    };

    if (Text.contains(lowerMessage, #text "meditation") or Text.contains(lowerMessage, #text "mindfulness")) {
      return "Meditation complements yoga beautifully. Start with just 5 minutes daily:\n1. Find a comfortable seated position\n2. Close your eyes and focus on your breath\n3. When thoughts arise, gently return to the breath\n4. Use guided meditations if helpful\n\nConsistency matters more than duration. Would you like a specific meditation technique?";
    };

    if (Text.contains(lowerMessage, #text "namaste") or Text.contains(lowerMessage, #text "hello") or Text.contains(lowerMessage, #text "hi")) {
      return "Namaste! 🙏 I'm your AI Yoga Coach. I can help you with:\n• Personalized course recommendations\n• Suggesting your next lesson\n• Creating routines based on your goals\n• Tracking your progress\n• Answering yoga questions\n\nHow can I support your practice today?";
    };

    // Fallback response with helpful yoga tips
    let fallbackResponses = [
      "That's a great question! In yoga, we focus on balancing effort with ease. Remember to listen to your body and breathe deeply throughout your practice. Would you like me to suggest a routine or check your progress?",
      "Yoga is a personal journey. Whether you're working on flexibility, strength, or mindfulness, consistency matters most. Try to practice a little each day rather than long sessions occasionally. How can I help you today?",
      "The beauty of yoga is that it meets you where you are. Focus on your breath, move mindfully, and be patient with yourself. Would you like personalized recommendations based on your profile and progress?",
      "Every yoga practice is an opportunity to connect with yourself. Remember: proper alignment, steady breathing, and mindful awareness are more important than achieving the 'perfect' pose. How can I support your journey?",
    ];

    let index = Int.abs(Time.now()) % fallbackResponses.size();
    fallbackResponses[index];
  };

  private func getCompletedLessons(
    lessonProgress : Map.Map<(Principal, Nat), ProgressTypes.LessonProgress>,
    userId : Principal,
  ) : [Nat] {
    let completed = List.empty<Nat>();
    for ((key, progress) in lessonProgress.entries()) {
      if (Principal.equal(key.0, userId) and progress.completed) {
        completed.add(key.1);
      };
    };
    completed.toArray();
  };

  private func getUserCourseProgress(
    courseProgress : Map.Map<(Principal, Nat), ProgressTypes.CourseProgress>,
    userId : Principal,
  ) : [ProgressTypes.CourseProgress] {
    let progressList = List.empty<ProgressTypes.CourseProgress>();
    for ((key, progress) in courseProgress.entries()) {
      if (Principal.equal(key.0, userId)) {
        progressList.add(progress);
      };
    };
    progressList.toArray();
  };

  private func findNextUncompletedLesson(
    lessons : Map.Map<Nat, CourseTypes.Lesson>,
    completedLessons : [Nat],
    _userId : Principal,
  ) : ?CourseTypes.Lesson {
    // Find the first uncompleted lesson ordered by course and orderIndex
    let candidates = List.empty<(Nat, CourseTypes.Lesson)>();
    for ((id, lesson) in lessons.entries()) {
      let isCompleted = completedLessons.find(
        func(lid) { lid == id },
      );
      if (isCompleted == null) {
        candidates.add((lesson.orderIndex, lesson));
      };
    };

    if (candidates.size() == 0) {
      return null;
    };

    // Sort by orderIndex
    let sorted = candidates.toArray().sort(
      func(a, b) { Nat.compare(a.0, b.0) },
    );

    ?sorted[0].1;
  };

  private func getRecommendations(
    courses : Map.Map<Nat, CourseTypes.Course>,
    experience : ?CommonTypes.YogaExperience,
    goal : ?CommonTypes.FitnessGoal,
  ) : [Text] {
    let recommendations = List.empty<Text>();

    for ((id, course) in courses.entries()) {
      var matches = false;

      // Match by experience level
      switch (experience) {
        case (?#beginner) {
          if (course.difficulty == #beginner) { matches := true };
        };
        case (?#intermediate) {
          if (course.difficulty == #intermediate or course.difficulty == #beginner) { matches := true };
        };
        case (?#advanced) {
          matches := true; // Advanced users can access all
        };
        case null { matches := true };
      };

      // Match by fitness goal (course title/description keywords)
      switch (goal) {
        case (?#flexibility) {
          let lowerTitle = course.title;
          let lowerDesc = course.description;
          if (Text.contains(lowerTitle, #text "flex") or Text.contains(lowerTitle, #text "stretch") or Text.contains(lowerDesc, #text "flexibility")) {
            matches := true;
          };
        };
        case (?#strength) {
          let lowerTitle = course.title;
          let lowerDesc = course.description;
          if (Text.contains(lowerTitle, #text "strength") or Text.contains(lowerTitle, #text "power") or Text.contains(lowerDesc, #text "strength")) {
            matches := true;
          };
        };
        case (?#stressRelief) {
          let lowerTitle = course.title;
          let lowerDesc = course.description;
          if (Text.contains(lowerTitle, #text "relax") or Text.contains(lowerTitle, #text "stress") or Text.contains(lowerTitle, #text "calm") or Text.contains(lowerDesc, #text "relaxation")) {
            matches := true;
          };
        };
        case (?#weightLoss) {
          let lowerTitle = course.title;
          let lowerDesc = course.description;
          if (Text.contains(lowerTitle, #text "weight") or Text.contains(lowerTitle, #text "fat") or Text.contains(lowerDesc, #text "weight loss")) {
            matches := true;
          };
        };
        case (?#generalFitness) { matches := true };
        case null {};
      };

      if (matches) {
        recommendations.add(course.title);
      };
    };

    recommendations.toArray();
  };

  private func suggestRoutine(
    goal : ?CommonTypes.FitnessGoal,
    practiceTime : ?CommonTypes.DailyPracticeTime,
  ) : Text {
    let timeText = switch (practiceTime) {
      case (?#lessThan15Min) { "10-15 minutes" };
      case (?#min15to30) { "20-30 minutes" };
      case (?#min30to60) { "30-45 minutes" };
      case (?#moreThan60Min) { "45-60 minutes" };
      case null { "20-30 minutes" };
    };

    let routine = switch (goal) {
      case (?#flexibility) {
        "Here's your flexibility-focused routine (" # timeText # "):\n\n" #
        "1. Warm-up: Cat-Cow stretches (2 min)\n" #
        "2. Sun Salutation A - 3 rounds (5 min)\n" #
        "3. Standing Forward Fold - hold 1 min\n" #
        "4. Pigeon Pose each side - hold 1 min each\n" #
        "5. Seated Straddle - hold 1 min\n" #
        "6. Butterfly Pose - hold 1 min\n" #
        "7. Cool down: Supine Twist + Savasana (3 min)\n\n" #
        "Focus on deep breathing and gentle stretching. Never force a stretch!";
      };
      case (?#strength) {
        "Here's your strength-building routine (" # timeText # "):\n\n" #
        "1. Warm-up: Joint rotations + dynamic stretches (3 min)\n" #
        "2. Sun Salutation B - 5 rounds (8 min)\n" #
        "3. Warrior I & II each side - hold 45 sec each\n" #
        "4. Plank - hold 30-60 sec\n" #
        "5. Chair Pose - hold 30 sec\n" #
        "6. Boat Pose - hold 20-30 sec\n" #
        "7. Cool down: Child's Pose + Savasana (3 min)\n\n" #
        "Engage your core and breathe steadily through each pose.";
      };
      case (?#stressRelief) {
        "Here's your stress-relief routine (" # timeText # "):\n\n" #
        "1. Centering: Seated meditation + breath awareness (3 min)\n" #
        "2. Gentle Neck & Shoulder rolls (2 min)\n" #
        "3. Cat-Cow + gentle spinal twists (3 min)\n" #
        "4. Child's Pose - hold 2 min\n" #
        "5. Legs-Up-The-Wall - hold 3 min\n" #
        "6. Supported Fish Pose - hold 2 min\n" #
        "7. Savasana with guided relaxation (5 min)\n\n" #
        "Focus on slow, deep breathing and letting go of tension.";
      };
      case (?#weightLoss) {
        "Here's your active routine (" # timeText # "):\n\n" #
        "1. Warm-up: Dynamic stretches (3 min)\n" #
        "2. Sun Salutation A+B flow - 10 rounds (10 min)\n" #
        "3. Warrior III each side - hold 30 sec\n" #
        "4. Chair Pose pulses - 15 reps\n" #
        "5. Plank to Downward Dog flow - 10 reps\n" #
        "6. Boat Pose with twists - 10 reps each side\n" #
        "7. Cool down: Deep stretches + Savasana (4 min)\n\n" #
        "Move with your breath and maintain steady effort.";
      };
      case (?#generalFitness) {
        "Here's your balanced wellness routine (" # timeText # "):\n\n" #
        "1. Centering: Breath awareness (2 min)\n" #
        "2. Sun Salutation A - 5 rounds (5 min)\n" #
        "3. Standing sequence: Mountain, Tree, Warrior II (5 min)\n" #
        "4. Balance work: Tree Pose each side - hold 30 sec\n" #
        "5. Core: Plank + Boat Pose (3 min)\n" #
        "6. Hip openers: Pigeon + Butterfly (3 min)\n" #
        "7. Savasana with body scan (5 min)\n\n" #
        "A well-rounded practice for overall health and wellbeing.";
      };
      case null {
        "Here's a gentle general routine (" # timeText # "):\n\n" #
        "1. Seated breath awareness (2 min)\n" #
        "2. Gentle Cat-Cow stretches (3 min)\n" #
        "3. Sun Salutation A - 3 rounds (5 min)\n" #
        "4. Standing Forward Fold + Half Lift (3 min)\n" #
        "5. Warrior I each side - hold 30 sec\n" #
        "6. Child's Pose - hold 2 min\n" #
        "7. Savasana (5 min)\n\n" #
        "A balanced practice suitable for all levels.";
      };
    };

    routine;
  };

  private func difficultyToText(diff : CommonTypes.Difficulty) : Text {
    switch (diff) {
      case (#beginner) { "Beginner" };
      case (#intermediate) { "Intermediate" };
      case (#advanced) { "Advanced" };
    };
  };
};
