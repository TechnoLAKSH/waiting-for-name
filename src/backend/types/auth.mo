import Common "common";

module {
  public type UserAccount = {
    id : Common.UserId;
    username : Common.Username;
    email : Common.Email;
    passwordHash : Text;
    role : Common.Role;
    createdAt : Common.Timestamp;
    emailVerified : Bool;
  };

  public type LoginInput = {
    username : Text;
    password : Text;
  };

  public type RegisterInput = {
    username : Text;
    email : Text;
    password : Text;
  };

  public type AuthResult = {
    #success : { token : Text; userId : Common.UserId; role : Common.Role };
    #error : Text;
  };
};
