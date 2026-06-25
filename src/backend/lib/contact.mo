import Time "mo:core/Time";
import List "mo:core/List";
import Types "../types";
import ContactTypes "../types/contact";
import CommonTypes "../types/common";
import EmailClient "mo:caffeineai-email/emailClient";
import Runtime "mo:core/Runtime";

module {
  public type ContactSubmission = ContactTypes.ContactSubmission;
  public type ContactFormInput = ContactTypes.ContactFormInput;

  public func submitContactForm(
    submissions : List.List<ContactSubmission>,
    nextSubmissionId : { var value : Nat },
    input : ContactFormInput,
  ) : ContactSubmission {
    let id = nextSubmissionId.value;
    nextSubmissionId.value += 1;
    let submission : ContactSubmission = {
      id;
      name = input.name;
      email = input.email;
      subject = input.subject;
      message = input.message;
      submittedAt = Int.abs(Time.now());
    };
    submissions.add(submission);
    submission;
  };

  public func listSubmissions(submissions : List.List<ContactSubmission>) : [ContactSubmission] {
    submissions.toArray();
  };

  public func sendContactEmail(submission : ContactSubmission) : async () {
    let result = await EmailClient.sendServiceEmail(
      "no-reply",
      ["manshiraghav32@gmail.com"],
      "Yogima Contact Form: " # submission.subject,
      "New contact form submission from Yogima\n\n" #
      "Name: " # submission.name # "\n" #
      "Email: " # submission.email # "\n" #
      "Subject: " # submission.subject # "\n" #
      "Message: " # submission.message # "\n" #
      "Submitted at: " # debug_show(submission.submittedAt),
    );
    switch (result) {
      case (#ok) {};
      case (#err(error)) {
        Runtime.trap("Failed to send contact email: " # error);
      };
    };
  };
};
