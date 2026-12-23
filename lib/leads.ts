export type ContactField = "name" | "email" | "phone";
export type ContactDetails = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const PHONE_PATTERN = /^\+?[\d\s().-]+$/;

/** Trims and validates contact details. Used by both the form and the API route. */
export function validateContact(input: Partial<Record<ContactField, unknown>>): {
  contact: ContactDetails;
  errors: ContactErrors;
} {
  const clean = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";

  const contact = {
    name: clean(input.name),
    email: clean(input.email),
    phone: clean(input.phone),
  };
  const errors: ContactErrors = {};

  if (!contact.name) {
    errors.name = "Please enter your name.";
  } else if (contact.name.length > 200) {
    errors.name = "Please enter a shorter name.";
  }

  if (!contact.email) {
    errors.email = "Please enter your email.";
  } else if (contact.email.length > 200 || !EMAIL_PATTERN.test(contact.email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (contact.phone) {
    const digits = contact.phone.replace(/\D/g, "").length;
    if (!PHONE_PATTERN.test(contact.phone) || digits < 7 || digits > 15) {
      errors.phone = "Please enter a valid phone number, or leave it blank.";
    }
  }

  return { contact, errors };
}

// Notion allows 2,000 characters per rich text object.
// https://developers.notion.com/reference/request-limits
const NOTION_TEXT_LIMIT = 2000;

/** Splits text into as many Notion rich text objects as it needs. */
export function toRichText(text: string) {
  const segments: { text: { content: string } }[] = [];

  for (let start = 0; start < text.length; ) {
    let end = Math.min(start + NOTION_TEXT_LIMIT, text.length);
    // Don't cut an emoji (surrogate pair) in half.
    if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1])) end--;
    segments.push({ text: { content: text.slice(start, end) } });
    start = end;
  }

  return segments;
}
