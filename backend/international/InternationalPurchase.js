const mongoose = require("mongoose");

/* ==========================================================
   SMARTEXAM INTERNATIONAL — PURCHASE SCHEMA

   Uses the dedicated International MongoDB connection.

   Separate from the existing Local CBT database.
========================================================== */

const InternationalPurchaseSchema = new mongoose.Schema(
  {
    /* ======================================================
       CANDIDATE
    ====================================================== */

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    /* ======================================================
       PURCHASED EXAMINATIONS
    ====================================================== */

    examCodes: {
      type: [
        {
          type: String,
          required: true,
          trim: true,
          uppercase: true,
        },
      ],
      required: true,
      validate: {
        validator: function (codes) {
          if (!Array.isArray(codes) || codes.length === 0) {
            return false;
          }

          const normalizedCodes = codes.map((code) =>
            String(code).trim().toUpperCase()
          );

          return (
            normalizedCodes.every(Boolean) &&
            new Set(normalizedCodes).size ===
              normalizedCodes.length
          );
        },
        message:
          "At least one unique examination code is required.",
      },
    },

    /* ======================================================
       PAYMENT DETAILS
    ====================================================== */

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    currency: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      enum: ["USD", "NGN"],
      default: "NGN",
    },

    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      default: "pending",
      index: true,
    },

    /* ======================================================
       PRICING SNAPSHOT
    ====================================================== */

    packageCode: {
      type: String,
      trim: true,
      uppercase: true,
      enum: ["SINGLE", "BUNDLE_3"],
      required: true,
    },

    usdReferencePrice: {
      type: Number,
      required: true,
      min: 0.01,
    },

    exchangeRate: {
      type: Number,
      
      min: 0.000001,
    },

    exchangeRateDate: {
      type: String,
      
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    exchangeRateProvider: {
      type: String,
      
      trim: true,
    },

    accessDays: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message:
          "Access duration must be a whole number of days.",
      },
    },

    examCount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message:
          "Examination count must be a whole number.",
      },
    },

    /* ======================================================
       PURCHASE AND ACCESS PERIOD
    ====================================================== */

    purchasedAt: {
      type: Date,
      default: null,
    },

    accessStartsAt: {
      type: Date,
      default: null,
    },

    accessExpiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/* ==========================================================
   INDEXES
========================================================== */

InternationalPurchaseSchema.index({
  userId: 1,
  status: 1,
});

InternationalPurchaseSchema.index({
  userId: 1,
  examCodes: 1,
  status: 1,
});

/* ==========================================================
   INTERNATIONAL MODEL FACTORY

   The model must be registered on the supplied
   International MongoDB connection.
========================================================== */

function getInternationalPurchaseModel(connection) {
  if (!connection) {
    throw new Error(
      "International MongoDB connection is required for InternationalPurchase."
    );
  }

  return (
    connection.models.InternationalPurchase ||
    connection.model(
      "InternationalPurchase",
      InternationalPurchaseSchema
    )
  );
}

module.exports = getInternationalPurchaseModel;