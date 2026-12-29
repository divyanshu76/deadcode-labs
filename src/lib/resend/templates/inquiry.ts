/** Everything a submitted project brief can contain. The owner gets every field; the client email repeats only the form's fixed options. */
export interface InquiryEmailData {
  name: string;
  business?: string;
  email: string;
  phone?: string;
  preferredContact?: string;
  projectType: string;
  projectTitle?: string;
  projectDescription: string;
  websiteUrl?: string;
  budget: string;
  /** Not collected by the website's form yet; shown once it is. */
  timeline?: string;
  inquiryId: string;
  createdAt: string; // ISO 8601
}
