import Common "common";

module {
  public type ContactSubmission = {
    id : Nat;
    name : Text;
    email : Common.Email;
    subject : Text;
    message : Text;
    submittedAt : Common.Timestamp;
  };

  public type ContactFormInput = {
    name : Text;
    email : Text;
    subject : Text;
    message : Text;
  };
};
