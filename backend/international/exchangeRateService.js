
/* ==========================================================
   SMARTEXAM INTERNATIONAL — USD PRICING SERVICE

   International package prices are charged in USD.
   No exchange-rate API is required for package pricing.

   This file does not initialize or verify payments.
========================================================== */

const INTERNATIONAL_PACKAGES = {
  SINGLE: {
    code: "SINGLE",
    usdPrice: 5,
    accessDays: 3,
    examCount: 1,
  },

  BUNDLE_3: {
    code: "BUNDLE_3",
    usdPrice: 12,
    accessDays: 7,
    examCount: 3,
  },
};

/* ==========================================================
   LEGACY COMPATIBILITY
   Retained temporarily for any existing imports.
   USD package pricing does not use this function.
========================================================== */

async function getUsdNgnRate() {
  throw new Error(
    "USD-only international pricing no longer uses exchange rates."
  );
}

/* ==========================================================
   CALCULATE INTERNATIONAL PACKAGE PRICES — USD ONLY
========================================================== */

async function getInternationalPricing() {
  const packages = Object.values(
    INTERNATIONAL_PACKAGES
  ).map((item) => ({
    code: item.code,
    currency: "USD",
    amountUsd: item.usdPrice,
    usdReferencePrice: item.usdPrice,
    accessDays: item.accessDays,
    examCount: item.examCount,
  }));

  return {
    success: true,
    packages,
  };
}

module.exports = {
  getUsdNgnRate,
  getInternationalPricing,
  INTERNATIONAL_PACKAGES,
};

/* ==========================================================
   OPTIONAL DIRECT TEST
========================================================== */

if (require.main === module) {
  getInternationalPricing()
    .then((result) => {
      console.log(
        JSON.stringify(result, null, 2)
      );
    })
    .catch((error) => {
      console.error(
        "International pricing test failed:",
        error.message
      );

      process.exitCode = 1;
    });
}
