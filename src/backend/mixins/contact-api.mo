import List "mo:core/List";
import Types "../types";
import ContactTypes "../types/contact";
import CommonTypes "../types/common";
import ContactLib "../lib/contact";

mixin (
  submissions : List.List<ContactTypes.ContactSubmission>,
  nextSubmissionId : { var value : Nat },
) {
  public shared func submitContactForm(input : ContactTypes.ContactFormInput) : async ContactTypes.ContactSubmission {
    let submission = ContactLib.submitContactForm(submissions, nextSubmissionId, input);
    await ContactLib.sendContactEmail(submission);
    submission;
  };

  public query ({ caller }) func listContactSubmissions() : async [ContactTypes.ContactSubmission] {
    ContactLib.listSubmissions(submissions);
  };
};
