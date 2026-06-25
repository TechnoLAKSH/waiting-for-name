import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Types "../types";
import ProfileTypes "../types/profile";
import CommonTypes "../types/common";
import Int "mo:core/Int";

module {
  public type UserProfile = ProfileTypes.UserProfile;
  public type ProfileInput = ProfileTypes.ProfileInput;

  public func createProfile(
    profiles : Map.Map<Principal, UserProfile>,
    userId : Principal,
    input : ProfileInput,
  ) : UserProfile {
    let profile : UserProfile = {
      userId = userId;
      fullName = input.fullName;
      age = input.age;
      gender = input.gender;
      height = input.height;
      weight = input.weight;
      fitnessGoal = input.fitnessGoal;
      yogaExperience = input.yogaExperience;
      dailyPracticeTime = input.dailyPracticeTime;
      updatedAt = Int.abs(Time.now());
    };
    profiles.add(userId, profile);
    profile;
  };

  public func updateProfile(
    profiles : Map.Map<Principal, UserProfile>,
    userId : Principal,
    input : ProfileInput,
  ) : ?UserProfile {
    switch (profiles.get(userId)) {
      case (?_) {
        let updated : UserProfile = {
          userId = userId;
          fullName = input.fullName;
          age = input.age;
          gender = input.gender;
          height = input.height;
          weight = input.weight;
          fitnessGoal = input.fitnessGoal;
          yogaExperience = input.yogaExperience;
          dailyPracticeTime = input.dailyPracticeTime;
          updatedAt = Int.abs(Time.now());
        };
        profiles.add(userId, updated);
        ?updated;
      };
      case null { null };
    };
  };

  public func getProfile(profiles : Map.Map<Principal, UserProfile>, userId : Principal) : ?UserProfile {
    profiles.get(userId);
  };

  public func hasProfile(profiles : Map.Map<Principal, UserProfile>, userId : Principal) : Bool {
    profiles.get(userId) != null;
  };
};
