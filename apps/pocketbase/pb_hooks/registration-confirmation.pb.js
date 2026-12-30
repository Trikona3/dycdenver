/// <reference path="../pb_data/types.d.ts" />

routerAdd("POST", "/api/registrations/send-confirmation", (e) => {
    const body = e.requestInfo().body;
    const name = body.name;
    const email = body.email;
    const eventIds = body.eventIds;
    const gitaPledge = body.gitaPledge === true;
    const wholeClass = body.registrationKind === 'series';
    const seriesId = body.seriesId;

    if (typeof name !== "string" || typeof email !== "string" ||
        !Array.isArray(eventIds) || (wholeClass ? typeof seriesId !== 'string' || !/^[a-z0-9]{15}$/.test(seriesId) || eventIds.length !== 0 : eventIds.length < 1) || eventIds.length > 2 ||
        eventIds.some((id) => typeof id !== "string" || !/^[a-z0-9]{15}$/.test(id)) ||
        new Set(eventIds).size !== eventIds.length) {
        throw new BadRequestError("Invalid registration confirmation details");
    }

    const selectedEvents = wholeClass ? [e.app.findRecordById('class_series', seriesId).getString('title') + ' (ongoing class)'] : eventIds.map((id) => {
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
        subject: wholeClass ? "Welcome to your Om Yoga Denver class" : "Om Yoga Denver registration received",
        text: `Namaste ${name},\n\n${wholeClass ? 'You have joined the following class' : 'Your registration has been received'}:\n\n${selectedEvents.map((event) => `- ${event}`).join("\n")}\n\nAll classes and programmes are free. We look forward to seeing you.${pledgeText}\n\nOm Yoga Denver`,
    });

    e.app.newMailClient().send(message);
    return e.json(200, { ok: true });
}, $apis.requireSuperuserAuth());
