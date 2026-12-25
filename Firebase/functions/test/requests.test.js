const assert = require("node:assert/strict");
const { after, beforeEach, mock, test } = require("node:test");
const { admin, closeEmulators, functions, resetEmulators } = require("./emulator.js");

beforeEach(async () => {
    await resetEmulators();
    await Promise.all(["alice", "bob", "late"].map((id) => admin.firestore().doc(`users/${id}`).set({ name: id })));
});
after(closeEmulators);

// Delivers a request after the function has read the list and right before it writes it.
async function runWithLateRequest(recipientId, run) {
    const reference = Object.getPrototypeOf(admin.database().ref());
    const path = `requests/${recipientId}`;
    let delivered = false;

    for (const method of ["set", "update", "transaction"]) {
        const original = reference[method];
        mock.method(reference, method, async function (...args) {
            const target = this.toString();
            const writesList = target.endsWith(`/${path}`) || (method === "update" && path in args[0]);

            if (writesList && !delivered) {
                delivered = true;
                await functions.sendRequest.run({ auth: { uid: "late" }, data: { peerId: recipientId } });
            }

            return original.apply(this, args);
        });
    }

    try {
        await run();
    } finally {
        mock.restoreAll();
    }

    assert.ok(delivered, "the function never wrote the request list");
}

async function requestsOf(userId) {
    return (await admin.database().ref(`requests/${userId}`).get()).val();
}

const actions = {
    "accepting a request": () => functions.createConversation.run({ auth: { uid: "alice" }, data: { peerId: "bob" } }),
    "blocking a user": () => functions.blockUser.run({ auth: { uid: "alice" }, data: { userIdToBlock: "bob" } })
};

for (const [name, run] of Object.entries(actions)) {
    for (const [recipientId, handledId] of [["alice", "bob"], ["bob", "alice"]]) {
        test(`${name} keeps a request that reaches ${recipientId} meanwhile`, async () => {
            await admin.database().ref(`requests/${recipientId}`).set([handledId]);

            await runWithLateRequest(recipientId, run);

            assert.deepEqual(await requestsOf(recipientId), ["late"]);
        });
    }
}

test("deleting an account keeps a request that reaches someone it had asked", async () => {
    await admin.database().ref("requests").set({ alice: ["bob"], bob: ["alice"] });

    await runWithLateRequest("alice", () => functions.deleteUserData.run({ uid: "bob" }));

    assert.deepEqual(await requestsOf("alice"), ["late"]);
    assert.equal(await requestsOf("bob"), null);
});
