import Common "common";

module {
  public type UserProfile = {
    userId : Common.UserId;
    fullName : Text;
    age : ?Nat;
    gender : ?Common.Gender;
    height : ?Nat;
    weight : ?Nat;
    fitnessGoal : ?Common.FitnessGoal;
    yogaExperience : ?Common.YogaExperience;
    dailyPracticeTime : ?Common.DailyPracticeTime;
    updatedAt : Common.Timestamp;
  };

  public type ProfileInput = {
    fullName : Text;
    age : ?Nat;
    gender : ?Common.Gender;
    height : ?Nat;
    weight : ?Nat;
    fitnessGoal : ?Common.FitnessGoal;
    yogaExperience : ?Common.YogaExperience;
    dailyPracticeTime : ?Common.DailyPracticeTime;
  };
};
