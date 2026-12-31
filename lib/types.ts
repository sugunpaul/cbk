export type BiblePromise = {
  reference: string;
  referenceTe: string;
  en: string;
  te: string;
};

/** What the browser gets back after a successful save. No DOB or location. */
export type PromiseCard = {
  firstName: string;
  promise: BiblePromise;
  /** Lets this visitor delete their own record. Null if APP_SECRET is not set. */
  deleteToken: string | null;
  /** True when this person had already registered and got the same card back. */
  alreadyMade?: boolean;
};
