import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Types "../types";
import ProfileTypes "../types/profile";
import CommonTypes "../types/common";
import ProfileLib "../lib/profile";

mixin (
  profiles : Map.Map<Principal, ProfileTypes.UserProfile>,
) {
  public shared ({ caller }) func createProfile(input : ProfileTypes.ProfileInput) : async ProfileTypes.UserProfile {
    switch (profiles.get(caller)) {
      case (?_) { Runtime.trap("Profile already exists") };
      case null {};
    };
    ProfileLib.createProfile(profiles, caller, input);
  };

  public shared ({ caller }) func updateProfile(input : ProfileTypes.ProfileInput) : async ?ProfileTypes.UserProfile {
    ProfileLib.updateProfile(profiles, caller, input);
  };

  public query ({ caller }) func getMyProfile() : async ?ProfileTypes.UserProfile {
    ProfileLib.getProfile(profiles, caller);
  };

  public query ({ caller }) func hasProfile() : async Bool {
    ProfileLib.hasProfile(profiles, caller);
  };
};
