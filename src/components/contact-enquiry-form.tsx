"use client";

import { useActionState, useRef, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { submitEnquiry } from "@/app/contact/actions";
import { enquirySubjects, type EnquiryField, type EnquiryState } from "@/lib/contact";
import styles from "./care-pages.module.css";

const emptyFields = { name: "", email: "", phone: "", subject: "", message: "" };
const initialState: EnquiryState = { status: "idle", message: "" };

export function ContactEnquiryForm() {
  const [fields, setFields] = useState(emptyFields);
  const submitting = useRef(false);
  const [state, action, pending] = useActionState(async (previous: EnquiryState, data: FormData) => {
    try {
      const result = await submitEnquiry(previous, data);
      if (result.status === "success") setFields(emptyFields);
      return result;
    } finally {
      submitting.current = false;
    }
  }, initialState);
  const update = (key: EnquiryField, value: string) => setFields((current) => ({ ...current, [key]: value }));
  const error = (key: EnquiryField) => state.errors?.[key] && <span id={key + "-error"} className={styles.error}>{state.errors[key]}</span>;
  const accessibility = (key: EnquiryField) => ({
    "aria-invalid": Boolean(state.errors?.[key]),
    "aria-describedby": state.errors?.[key] ? key + "-error" : undefined,
  });

  return (
    <form
      action={action}
      className={styles.form}
      aria-busy={pending}
      onSubmit={(event) => {
        if (submitting.current) {
          event.preventDefault();
          return;
        }
        submitting.current = true;
      }}
    >
      <div className={styles.field}>
        <label htmlFor="contact-name">Full name</label>
        <input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={120} value={fields.name} onChange={(e) => update("name", e.target.value)} {...accessibility("name")} />
        {error("name")}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-email">Email address</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={(e) => update("email", e.target.value)} {...accessibility("email")} />
        {error("email")}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-phone">Phone number <span>(optional)</span></label>
        <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} value={fields.phone} onChange={(e) => update("phone", e.target.value)} {...accessibility("phone")} />
        {error("phone")}
      </div>
      <div className={styles.field}>
        <label htmlFor="contact-subject">Subject</label>
        <select id="contact-subject" name="subject" required value={fields.subject} onChange={(e) => update("subject", e.target.value)} {...accessibility("subject")}>
          <option value="">Choose a subject</option>
          {enquirySubjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
        </select>
        {error("subject")}
      </div>
      <div className={styles.field + " " + styles.full}>
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" required minLength={10} maxLength={5000} value={fields.message} onChange={(e) => update("message", e.target.value)} placeholder="How can we help? Include your order number if relevant." {...accessibility("message")} />
        {error("message")}
      </div>
      <p className={styles.formNote + " " + styles.full}>We use these details to respond to your enquiry. Please do not include passwords or payment card details. Read our <a href="/policies/privacy">Privacy Policy</a>.</p>
      <div className={styles.full}>
        <button className={styles.submit} type="submit" disabled={pending}>
          {pending ? <><LoaderCircle size={17} aria-hidden /> Sending…</> : <>Send enquiry <ArrowRight size={17} aria-hidden /></>}
        </button>
      </div>
      {state.status !== "idle" && <div className={styles.feedback} role={state.status === "error" ? "alert" : "status"}>{state.message}</div>}
    </form>
  );
}
