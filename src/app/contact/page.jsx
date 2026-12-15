"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./contact.module.scss";

const inquiryTypes = {
  customer: [
    "Order status",
    "Product question",
    "Return or refund",
    "Payment issue",
    "Account help",
    "General enquiry",
  ],
  seller: [
    "Become a seller",
    "Store setup",
    "Product listing",
    "Orders and shipping",
    "Payments and payouts",
    "Account verification",
    "General enquiry",
  ],
};

const initialForm = {
  audience: "customer",
  name: "",
  email: "",
  phone: "",
  inquiryType: "",
  subject: "",
  message: "",
  website: "",
};

export default function ContactPage() {
  const [formData, setFormData] = useState(initialForm);
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
      ...(name === "audience" ? { inquiryType: "" } : {}),
    }));
    if (status !== "idle") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "We couldn't send your message.");
      }

      setStatus("sent");
      setFeedback("Thanks for reaching out. Our team will be in touch soon.");
      setFormData(initialForm);
    } catch (error) {
      setStatus("error");
      setFeedback(
        error instanceof Error
          ? error.message
          : "We couldn't send your message. Please try again.",
      );
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.eyebrow}>WE’RE HERE TO HELP</p>
        <h1>Let’s get you the right support.</h1>
        <p className={styles.intro}>
          Questions about an order, looking to sell, or have something else in
          mind? Tell us a little more and our team will point you in the right
          direction.
        </p>
      </header>

      <div className={styles.content}>
        <section className={styles.formCard} aria-labelledby="form-title">
          <div className={styles.cardHeader}>
            <p className={styles.step}>CONTACT NINZO MART</p>
            <h2 id="form-title">How can we help?</h2>
            <p>Share the details below and we’ll get back to you.</p>
          </div>

          <form
            className={styles.form}
            onSubmit={handleSubmit}
            aria-busy={status === "sending"}
          >
            <fieldset className={styles.audienceFieldset}>
              <legend>I’m contacting you as a</legend>
              <div className={styles.audienceOptions}>
                {[
                  ["customer", "Customer", "I’m shopping or have an order"],
                  ["seller", "Seller", "I sell or want to sell with us"],
                ].map(([value, title, description]) => (
                  <label
                    className={`${styles.audienceOption} ${
                      formData.audience === value ? styles.selected : ""
                    }`}
                    key={value}
                  >
                    <input
                      type="radio"
                      name="audience"
                      value={value}
                      checked={formData.audience === value}
                      onChange={handleChange}
                    />
                    <span className={styles.radioMark} aria-hidden="true" />
                    <span>
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className={styles.fieldGrid}>
              <div className={styles.field}>
                <label htmlFor="contact-name">Your name</label>
                <input
                  autoComplete="name"
                  id="contact-name"
                  maxLength={100}
                  name="name"
                  onChange={handleChange}
                  placeholder="Full name"
                  required
                  value={formData.name}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-email">Email address</label>
                <input
                  autoComplete="email"
                  id="contact-email"
                  maxLength={254}
                  name="email"
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  type="email"
                  value={formData.email}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-phone">
                  Phone number <span>(optional)</span>
                </label>
                <input
                  autoComplete="tel"
                  id="contact-phone"
                  maxLength={30}
                  name="phone"
                  onChange={handleChange}
                  placeholder="+91 00000 00000"
                  type="tel"
                  value={formData.phone}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="contact-inquiry">What is this about?</label>
                <select
                  id="contact-inquiry"
                  name="inquiryType"
                  onChange={handleChange}
                  required
                  value={formData.inquiryType}
                >
                  <option value="" disabled>
                    Choose a topic
                  </option>
                  {inquiryTypes[formData.audience].map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-subject">
                Subject <span>(optional)</span>
              </label>
              <input
                id="contact-subject"
                maxLength={120}
                name="subject"
                onChange={handleChange}
                placeholder="A short summary"
                value={formData.subject}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-message">Your message</label>
              <textarea
                id="contact-message"
                maxLength={3000}
                minLength={10}
                name="message"
                onChange={handleChange}
                placeholder="Include any details that will help us assist you."
                required
                rows={5}
                value={formData.message}
              />
              <small className={styles.helperText}>
                Please don’t include payment card details or passwords.
              </small>
            </div>

            <div className={styles.trap} aria-hidden="true">
              <label htmlFor="contact-website">Leave this field empty</label>
              <input
                autoComplete="off"
                id="contact-website"
                name="website"
                onChange={handleChange}
                tabIndex={-1}
                value={formData.website}
              />
            </div>

            {feedback && (
              <p
                className={
                  status === "error" ? styles.errorMessage : styles.successMessage
                }
                role={status === "error" ? "alert" : "status"}
              >
                {feedback}
              </p>
            )}

            <button
              className={styles.submitButton}
              disabled={status === "sending"}
              type="submit"
            >
              {status === "sending" ? "Sending your message…" : "Send message"}
              {status !== "sending" && <span aria-hidden="true">→</span>}
            </button>
            <p className={styles.privacyNote}>
              Your details are only used to respond to your enquiry.
            </p>
          </form>
        </section>

        <aside className={styles.supportCard}>
          <div className={styles.supportIcon} aria-hidden="true">
            ?
          </div>
          <p className={styles.step}>A REAL PERSON, READY TO HELP</p>
          <h2>We’ll take it from here.</h2>
          <p className={styles.supportCopy}>
            Every message goes to our support team. We usually reply within one
            business day.
          </p>

          <div className={styles.supportDetail}>
            <span className={styles.detailIcon} aria-hidden="true">
              @
            </span>
            <div>
              <span className={styles.detailLabel}>Prefer email?</span>
              <a href="mailto:st8493510@gmail.com">st8493510@gmail.com</a>
            </div>
          </div>
          <div className={styles.supportDetail}>
            <span className={styles.detailIcon} aria-hidden="true">
              ◷
            </span>
            <div>
              <span className={styles.detailLabel}>Support hours</span>
              <strong>Mon – Sat, 10:00 AM – 6:00 PM IST</strong>
            </div>
          </div>

          <div className={styles.supportNote}>
            <strong>For order questions</strong>
            <p>
              Include your order number in the message so we can help you
              faster.
            </p>
          </div>
        </aside>
      </div>

      <section className={styles.sellerSection} aria-labelledby="seller-title">
        <div className={styles.sellerCopy}>
          <p className={styles.step}>GROW WITH NINZO MART</p>
          <h2 id="seller-title">Ready to start selling?</h2>
          <p>
            Turn your products into a growing business. Apply for a seller
            store and manage products, orders, and payouts from one dashboard.
          </p>
        </div>

        <div className={styles.sellerBenefits} aria-label="Seller benefits">
          <div>
            <strong>Free to apply</strong>
            <span>Submit your store for review at no cost.</span>
          </div>
          <div>
            <strong>Easy store setup</strong>
            <span>Add products and manage orders in one place.</span>
          </div>
          <div>
            <strong>Support that helps</strong>
            <span>Get guidance whenever you need it.</span>
          </div>
        </div>

        <Link className={styles.sellerAction} href="/seller/apply">
          Start selling <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
