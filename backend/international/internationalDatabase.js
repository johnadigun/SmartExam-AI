const mongoose = require("mongoose");

let internationalConnection = null;
let internationalConnectionPromise = null;

/* ==========================================================
   SMARTEXAM INTERNATIONAL DATABASE CONNECTION

   Uses INTERNATIONAL_MONGO_URI exclusively.

   This connection is separate from the Local CBT database,
   which continues to use MONGO_URI.
========================================================== */

async function getInternationalConnection() {
  if (internationalConnection?.readyState === 1) {
    return internationalConnection;
  }

  if (!internationalConnectionPromise) {
    const mongoUri = process.env.INTERNATIONAL_MONGO_URI;

    if (!mongoUri) {
      throw new Error(
        "INTERNATIONAL_MONGO_URI is not configured."
      );
    }

    const connection = mongoose.createConnection(
      mongoUri,
      {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
      }
    );

    internationalConnection = connection;

    internationalConnectionPromise = connection
      .asPromise()
      .then(() => {
        console.log(
          "SmartExam International MongoDB connected:",
          connection.name
        );

        return connection;
      })
      .catch(async (error) => {
        if (internationalConnection === connection) {
          internationalConnection = null;
          internationalConnectionPromise = null;
        }

        try {
          if (connection.readyState !== 0) {
            await connection.close();
          }
        } catch (closeError) {
          console.error(
            "International database cleanup error:",
            closeError.message
          );
        }

        console.error(
          "International MongoDB connection error:",
          error.message
        );

        throw error;
      });
  }

  return internationalConnectionPromise;
}

module.exports = getInternationalConnection;