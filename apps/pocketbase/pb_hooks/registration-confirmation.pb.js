/// <reference path="../pb_data/types.d.ts" />

routerAdd("POST", "/api/registrations/send-confirmation", (e) => {
    const body = e.requestInfo().body;
    const name = body.name;
    const email = body.email;
    const eventIds = body.eventIds;
    const gitaPledge = body.gitaPledge === true;

    if (typeof name !== "string" || typeof email !== "string" ||
        !Array.isArray(eventIds) || eventIds.length < 1 || eventIds.length > 2 ||
        eventIds.some((id) => typeof id !== "string" || !/^[a-z0-9]{15}$/.test(id)) ||
        new Set(eventIds).size !== eventIds.length) {
        throw new BadRequestError("Invalid registration confirmation details");
    }

    const selectedEvents = eventIds.map((id) => {
        const event = e.app.findRecordById("events", id);
        const location = event.getString("location");
        return `${event.getString("title")}${location ? ` — ${location}` : ""}`;
    });
    const senderAddress = e.app.settings().meta.senderAddress;
    if (!senderAddress) {
        throw new Error("PocketBase sender address is not configured");
    }

    const pledgeText = gitaPledge
        ? "\n\nPledge: I pledge to be part of the Gita Movement."
        : "";
    const message = new MailerMessage({
        from: {
            address: senderAddress,
            name: e.app.settings().meta.senderName,
        },
        to: [{ address: email }],
        subject: "Om Yoga Denver registration received",
        text: `Namaste ${name},\n\nYour registration for the following event${selectedEvents.length === 1 ? "" : "s"} has been received:\n\n${selectedEvents.map((event) => `- ${event}`).join("\n")}\n\nWe look forward to seeing you.${pledgeText}\n\nOm Yoga Denver`,
    });

    e.app.newMailClient().send(message);
    return e.json(200, { ok: true });
}, $apis.requireSuperuserAuth());
