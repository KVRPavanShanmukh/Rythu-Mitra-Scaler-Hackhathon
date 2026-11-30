/**
 * Farmer Mongoose Model for Rythu Mitra.
 *
 * Document structure:
 * {
 *   rythuId:                  "12345"           — unique 5-6 digit Farmer ID
 *   farmerName:               "optional name"
 *   languageId:               "te"              — registration language
 *   securityQuestion:         "మీ గ్రామం పేరు ఏమిటి?"  — ORIGINAL question text in original language/script
 *   securityQuestionKey:      "village"         — language-independent key (optional metadata)
 *   securityQuestionLanguage: "te"              — language code of question text
 *   securityAnswerHash:       { algorithm, saltHex, hashHex, iterations }  — never plaintext
 *   region: { stateId, stateLabel, slangId, slangLabel }
 *   history:                  [ ... ]           — conversation history
 *   notes:                    [ ... ]           — saved notes
 *   authAttempts:             Number            — failed login attempts (server-side)
 *   lockedUntil:              Date | null       — lockout expiry
 *   createdAt, updatedAt
 * }
 *
 * NEVER expose securityAnswerHash in API responses.
 */

import { mongoose } from './connection.js';

const { Schema } = mongoose;

const SecurityHashSchema = new Schema(
  {
    algorithm: { type: String, required: true, enum: ['PBKDF2-SHA256'] },
    saltHex: { type: String, required: true },
    hashHex: { type: String, required: true },
    iterations: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const RegionSchema = new Schema(
  {
    stateId: { type: String, default: '' },
    stateLabel: { type: String, default: '' },
    slangId: { type: String, default: '' },
    slangLabel: { type: String, default: '' },
  },
  { _id: false }
);

const FarmerSchema = new Schema(
  {
    rythuId: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{5,6}$/,
      index: true,
    },
    farmerName: { type: String, default: '', trim: true, maxlength: 120 },
    languageId: {
      type: String,
      default: 'en',
      enum: ['en', 'te', 'ta', 'kn', 'ml'],
    },

    // Stored verbatim in whatever language the farmer typed during registration
    securityQuestion: {
      type: String,
      required: true,
      trim: false, // preserve original whitespace/script
      maxlength: 300,
    },
    // Optional language-independent key ('village', 'first_crop', 'mother_name', 'school')
    securityQuestionKey: { type: String, default: '' },
    // BCP-47 language code of the question text itself
    securityQuestionLanguage: { type: String, default: '' },

    // Hashed answer — NEVER store or expose plaintext
    securityAnswerHash: { type: SecurityHashSchema, required: true, select: false },

    region: { type: RegionSchema, default: () => ({}) },
    history: { type: Array, default: [] },
    notes: { type: Array, default: [] },

    // Server-side rate limiting (not client-exposed)
    authAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
    collection: 'farmers',
  }
);

// Prevent hash from leaking in any toJSON/toObject call
FarmerSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.securityAnswerHash;
    delete ret.authAttempts;
    delete ret.lockedUntil;
    delete ret.__v;
    return ret;
  },
});

FarmerSchema.set('toObject', {
  transform(_doc, ret) {
    delete ret.securityAnswerHash;
    delete ret.authAttempts;
    delete ret.lockedUntil;
    return ret;
  },
});

export const Farmer =
  mongoose.models.Farmer || mongoose.model('Farmer', FarmerSchema);
