import Principal "mo:core/Principal";

module {
  public type UserId = Principal;
  public type Timestamp = Nat;
  public type Email = Text;
  public type Username = Text;
  public type CourseId = Nat;
  public type LessonId = Nat;

  public type Gender = {
    #male;
    #female;
    #other;
    #preferNotToSay;
  };

  public type FitnessGoal = {
    #weightLoss;
    #flexibility;
    #strength;
    #stressRelief;
    #generalFitness;
  };

  public type YogaExperience = {
    #beginner;
    #intermediate;
    #advanced;
  };

  public type DailyPracticeTime = {
    #lessThan15Min;
    #min15to30;
    #min30to60;
    #moreThan60Min;
  };

  public type Role = {
    #admin;
    #user;
  };

  public type Difficulty = {
    #beginner;
    #intermediate;
    #advanced;
  };
};
