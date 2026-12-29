export const enquirySubjects = [
  "Order enquiry",
  "Return or exchange",
  "Shipping and delivery",
  "Product enquiry",
  "Privacy enquiry",
  "Other",
] as const;

export type EnquiryField = "name" | "email" | "phone" | "subject" | "message";
export type EnquiryState = {
  status: "idle" | "error" | "success";
  message: string;
  errors?: Partial<Record<EnquiryField, string>>;
};
