import {onRequest} from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";

// This is a placeholder function to test the setup.
export const helloSparky = onRequest((request, response) => {
  logger.info("Hello logs!", {structuredData: true});
  response.send("Hello from Sparky!");
  response.json({ message: "Hello from a JSON-loving Sparky!" });
});