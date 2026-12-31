// Shared by the form (instant feedback) and the API route (the check that counts).

export const LIMITS = { nameMin: 2, nameMax: 80, locationMin: 2, locationMax: 100 };
export const EARLIEST_DOB = "1900-01-01";

export type Field = "fullName" | "dateOfBirth" | "location" | "consentGiven";
export type FieldErrors = Partial<Record<Field, string>>;
export type ValidDetails = {
  fullName: string;
  dateOfBirth: Date;
  location: string;
  consentGiven: true;
};

// Letters and vowel signs from any script. \u200c and \u200d are the invisible
// joiners that Telugu keyboards insert.
const NAME = /^[\p{L}\p{M}\u200c\u200d .'’-]+$/u;
const LOCATION = /^[\p{L}\p{M}\p{Nd}\u200c\u200d .,'’()/-]+$/u;
const HAS_LETTER = /\p{L}/u;

export function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.normalize("NFC").replace(/\s+/g, " ").trim();
}

/** Today's date in India as YYYY-MM-DD. */
export function todayInIndia(now = new Date()): string {
  return new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);
}

export function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  // The round trip rejects dates such as 2001-02-30.
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

export function validateDetails(
  input: unknown,
  now = new Date(),
): { ok: true; data: ValidDetails } | { ok: false; errors: FieldErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const fullName = cleanText(raw.fullName);
  if (!fullName) errors.fullName = "Enter your full name.";
  else if (fullName.length < LIMITS.nameMin) errors.fullName = "Enter at least 2 letters.";
  else if (fullName.length > LIMITS.nameMax)
    errors.fullName = `Keep your name under ${LIMITS.nameMax} characters.`;
  else if (!NAME.test(fullName) || !HAS_LETTER.test(fullName))
    errors.fullName = "Use letters only, without numbers or symbols.";

  const dateOfBirth = parseDate(raw.dateOfBirth);
  if (!raw.dateOfBirth) errors.dateOfBirth = "Choose your date of birth.";
  else if (!dateOfBirth) errors.dateOfBirth = "Enter a valid date.";
  else if ((raw.dateOfBirth as string) > todayInIndia(now))
    errors.dateOfBirth = "Date of birth can't be in the future.";
  else if ((raw.dateOfBirth as string) < EARLIEST_DOB)
    errors.dateOfBirth = "Enter a date after 1900.";

  const location = cleanText(raw.location);
  if (!location) errors.location = "Enter your city, town or village.";
  else if (location.length < LIMITS.locationMin) errors.location = "Enter at least 2 letters.";
  else if (location.length > LIMITS.locationMax)
    errors.location = `Keep your location under ${LIMITS.locationMax} characters.`;
  else if (!LOCATION.test(location) || !HAS_LETTER.test(location))
    errors.location = "Enter the name of your city, town or village.";

  if (raw.consentGiven !== true) errors.consentGiven = "Tick the box to agree before continuing.";

  if (Object.keys(errors).length > 0 || !dateOfBirth) return { ok: false, errors };
  return { ok: true, data: { fullName, dateOfBirth, location, consentGiven: true } };
}

/** Same key for the same person, however they type capitals, dots and spaces. */
export function personKey(fullName: string, dateOfBirth: Date): string {
  const name = fullName.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{M}]/gu, "");
  return `${name}|${dateOfBirth.toISOString().slice(0, 10)}`;
}

/** First given name, skipping initials: "D. Sugun Paul" becomes "Sugun". */
export function firstNameOf(fullName: string): string {
  const parts = fullName.split(" ").flatMap((part) => part.split(/(?<=\.)/));
  const given = parts.find((part) => !part.endsWith(".") && [...part].length > 1);
  return given ?? fullName;
}
