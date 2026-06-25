import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";

module {
  type OldActor = {};

  type NewActor = {
    var users : Map.Map<Principal, {
      id : Principal;
      username : Text;
      email : Text;
      passwordHash : Text;
      role : { #admin; #user };
      createdAt : Nat;
      emailVerified : Bool
    }>;
    var usernameToId : Map.Map<Text, Principal>;
    var emailToId : Map.Map<Text, Principal>;
    var profiles : Map.Map<Principal, {
      userId : Principal;
      fullName : Text;
      age : ?Nat;
      gender : ?{ #male; #female; #other; #preferNotToSay };
      height : ?Nat;
      weight : ?Nat;
      fitnessGoal : ?{ #weightLoss; #flexibility; #strength; #stressRelief; #generalFitness };
      yogaExperience : ?{ #beginner; #intermediate; #advanced };
      dailyPracticeTime : ?{ #lessThan15Min; #min15to30; #min30to60; #moreThan60Min };
        updatedAt : Nat
    }>;
    var courses : Map.Map<Nat, {
      id : Nat;
      title : Text;
      description : Text;
      difficulty : { #beginner; #intermediate; #advanced };
      durationMinutes : Nat;
      image : ?Blob;
      createdAt : Nat;
      updatedAt : Nat;
    }>;
    var lessons : Map.Map<Nat, {
      id : Nat;
      courseId : Nat;
      title : Text;
      description : Text;
      durationMinutes : Nat;
      video : ?Blob;
      orderIndex : Nat;
      createdAt : Nat;
    }>;
    var lessonProgress : Map.Map<(Principal, Nat), {
      userId : Principal;
      lessonId : Nat;
      courseId : Nat;
      completed : Bool;
      completedAt : ?Nat;
    }>;
    var courseProgress : Map.Map<(Principal, Nat), {
      userId : Principal;
      courseId : Nat;
      totalLessons : Nat;
      completedLessons : Nat;
      startedAt : Nat;
      lastAccessedAt : Nat;
    }>;
    var chatHistories : Map.Map<Principal, List.List<{
      id : Nat;
      userId : Principal;
      role : { #user; #assistant };
      content : Text;
      timestamp : Nat;
    }>>;
    var contactSubmissions : List.List<{
      id : Nat;
      name : Text;
      email : Text;
      subject : Text;
      message : Text;
      submittedAt : Nat;
    }>;
    var nextCourseId : { var value : Nat };
    var nextLessonId : { var value : Nat };
    var nextMessageId : { var value : Nat };
    var nextSubmissionId : { var value : Nat };
    var verifiedEmails : { verifiedEmails : Set.Set<Text> };
  };

  public func migration(_old : OldActor) : NewActor {
    {
      var users = Map.empty<Principal, {
        id : Principal;
        username : Text;
        email : Text;
        passwordHash : Text;
        role : { #admin; #user };
        createdAt : Nat;
        emailVerified : Bool
      }>();
      var usernameToId = Map.empty<Text, Principal>();
      var emailToId = Map.empty<Text, Principal>();
      var profiles = Map.empty<Principal, {
        userId : Principal;
        fullName : Text;
        age : ?Nat;
        gender : ?{ #male; #female; #other; #preferNotToSay };
        height : ?Nat;
        weight : ?Nat;
        fitnessGoal : ?{ #weightLoss; #flexibility; #strength; #stressRelief; #generalFitness };
        yogaExperience : ?{ #beginner; #intermediate; #advanced };
        dailyPracticeTime : ?{ #lessThan15Min; #min15to30; #min30to60; #moreThan60Min };
        updatedAt : Nat;
      }>();
      var courses = Map.empty<Nat, {
        id : Nat;
        title : Text;
        description : Text;
        difficulty : { #beginner; #intermediate; #advanced };
        durationMinutes : Nat;
        image : ?Blob;
        createdAt : Nat;
        updatedAt : Nat;
      }>();
      var lessons = Map.empty<Nat, {
        id : Nat;
        courseId : Nat;
        title : Text;
        description : Text;
        durationMinutes : Nat;
        video : ?Blob;
        orderIndex : Nat;
        createdAt : Nat;
      }>();
      var lessonProgress = Map.empty<(Principal, Nat), {
        userId : Principal;
        lessonId : Nat;
        courseId : Nat;
        completed : Bool;
        completedAt : ?Nat;
      }>();
      var courseProgress = Map.empty<(Principal, Nat), {
        userId : Principal;
        courseId : Nat;
        totalLessons : Nat;
        completedLessons : Nat;
        startedAt : Nat;
        lastAccessedAt : Nat;
      }>();
      var chatHistories = Map.empty<Principal, List.List<{
        id : Nat;
        userId : Principal;
        role : { #user; #assistant };
        content : Text;
        timestamp : Nat;
      }>>();
      var contactSubmissions = List.empty<{
        id : Nat;
        name : Text;
        email : Text;
        subject : Text;
        message : Text;
        submittedAt : Nat;
      }>();
      var nextCourseId = { var value = 1 };
      var nextLessonId = { var value = 1 };
      var nextMessageId = { var value = 1 };
      var nextSubmissionId = { var value = 1 };
      var verifiedEmails = { verifiedEmails = Set.empty<Text>() };
    };
  };
};
