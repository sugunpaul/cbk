import "server-only";
import mongoose, { Schema, type Model } from "mongoose";
import { LIMITS } from "@/lib/validation";

export interface PromiseCardUserFields {
  fullName: string;
  dateOfBirth: Date;
  location: string;
  consentGiven: boolean;
  createdAt: Date;
}

const schema = new Schema<PromiseCardUserFields>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: LIMITS.nameMax },
    dateOfBirth: { type: Date, required: true },
    location: { type: String, required: true, trim: true, maxlength: LIMITS.locationMax },
    consentGiven: {
      type: Boolean,
      required: true,
      validate: { validator: (value: boolean) => value === true, message: "Consent is required" },
    },
  },
  {
    collection: "promise_card_users",
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

schema.index({ createdAt: -1 });

// Compares names without regard to capitals, spaces, dots or hyphens.
export const SAME_NAME = { locale: "en", strength: 2, alternate: "shifted" } as const;

export const PromiseCardUser: Model<PromiseCardUserFields> =
  (mongoose.models.PromiseCardUser as Model<PromiseCardUserFields>) ??
  mongoose.model<PromiseCardUserFields>("PromiseCardUser", schema);

let onePerPerson: Promise<unknown> | undefined;

/** Makes MongoDB itself refuse a second record for the same name and date of birth. */
export async function ensureOnePerPerson(): Promise<void> {
  onePerPerson ??= PromiseCardUser.collection.createIndex(
    { fullName: 1, dateOfBirth: 1 },
    { name: "one_card_per_person", unique: true, collation: SAME_NAME },
  );
  try {
    await onePerPerson;
  } catch (error) {
    onePerPerson = undefined;
    throw error;
  }
}
