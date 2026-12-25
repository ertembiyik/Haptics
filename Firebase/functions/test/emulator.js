const { FIREBASE_DATABASE_EMULATOR_HOST, FIRESTORE_EMULATOR_HOST } = process.env;

if (!FIREBASE_DATABASE_EMULATOR_HOST || !FIRESTORE_EMULATOR_HOST) {
    throw new Error("Tests only run against the Firebase emulators. Use `npm test`.");
}

process.env.GCLOUD_PROJECT = "demo-haptics";
process.env.FIREBASE_DATABASE_URL = "https://demo-haptics-default-rtdb.firebaseio.com";

const functions = require("../lib/index.js");
const admin = require("firebase-admin");

async function resetEmulators() {
    await admin.database().ref().remove();
    const response = await fetch(
        `http://${FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/demo-haptics/databases/(default)/documents`,
        { method: "DELETE" }
    );

    if (!response.ok) {
        throw new Error(`Failed to clear Firestore: ${response.status}`);
    }
}

module.exports = { admin, functions, resetEmulators, closeEmulators: () => admin.app().delete() };
