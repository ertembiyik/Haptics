const admin = require("firebase-admin");

const args = process.argv.slice(2);
const shouldWrite = args.includes("--write");
const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || args.find((arg) => !arg.startsWith("--"));

if (!projectId) {
    console.error("Missing project id. Set GOOGLE_CLOUD_PROJECT or pass it as the first argument.");
    process.exit(1);
}

admin.initializeApp({ projectId });

async function main() {
    const firestore = admin.firestore();
    const snapshot = await firestore.collection("pushTokens").get();

    const documentsWithoutId = snapshot.docs.filter((document) => document.get("id") !== document.id);

    if (shouldWrite) {
        const writer = firestore.bulkWriter();

        documentsWithoutId.forEach((document) => {
            writer.update(document.ref, { id: document.id });
        });

        await writer.close();
    }

    console.log(JSON.stringify({
        documentsScanned: snapshot.size,
        documentsWithoutId: documentsWithoutId.length,
        written: shouldWrite,
    }, null, 2));
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
