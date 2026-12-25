const assert = require("node:assert/strict");
const { after, beforeEach, test } = require("node:test");
const { admin, closeEmulators, functions, resetEmulators } = require("./emulator.js");

beforeEach(resetEmulators);
after(closeEmulators);

function addReport(reportedId, reporterId, id) {
    return admin.firestore().doc(`reports/${reportedId}/entries/${id}`).set({
        id,
        reporterId,
        issue: "username",
        subIssue: "Other",
        timestamp: new Date()
    });
}

test("deleting an account removes only the reports that user wrote", async () => {
    await addReport("bob", "deleted", "written-about-bob");
    await addReport("carol", "deleted", "written-about-carol");
    await addReport("bob", "carol", "carol-about-bob");
    await addReport("deleted", "bob", "bob-about-deleted");

    await functions.deleteUserData.run({ uid: "deleted" });

    const remaining = await admin.firestore().collectionGroup("entries").get();
    assert.deepEqual(remaining.docs.map((entry) => entry.id).sort(), ["bob-about-deleted", "carol-about-bob"]);
});
