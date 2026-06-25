import Common "common";

module {
  public type ChatMessage = {
    id : Nat;
    userId : Common.UserId;
    role : {
      #user;
      #assistant;
    };
    content : Text;
    timestamp : Common.Timestamp;
  };

  public type ChatHistory = {
    userId : Common.UserId;
    messages : [ChatMessage];
  };
};
