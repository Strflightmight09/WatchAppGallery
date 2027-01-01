// Days until the dates set on the app's phone page, soonest first. Tap one for its date. Swipe down for the list again.
let events = [];
let shown = [];
let openEvent = null;

/** Events come from the phone as "name|2027-03-14" lines. */
function load() {
    const saved = storage.get("events");
    events = saved ? saved.split("\n").map(line => ({name: line.split("|")[0], date: line.split("|")[1]})) : [];
}

function daysUntil(date) {
    const parts = date.split("-").map(Number);
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function describe(days) {
    if (days === 0)
        return "today";
    if (days === 1)
        return "tomorrow";
    if (days < 0)
        return -days + " d ago";
    return days + " days";
}

/** Dates still to come, soonest first, then the ones gone by, latest first, so a passed date doesn't top the list. */
function ordered() {
    const withDays = events.map(event => ({event: event, days: daysUntil(event.date)}));
    const upcoming = withDays.filter(item => item.days >= 0).sort((a, b) => a.days - b.days);
    const past = withDays.filter(item => item.days < 0).sort((a, b) => b.days - a.days);
    return upcoming.concat(past).map(item => item.event);
}

function shorten(text, length) {
    return text.length > length ? text.slice(0, length - 3) + "..." : text;
}

/**
 * Until the phone sets the watch's time, as after a restart with the phone away, today isn't known, so no day count can
 * be right. The list waits for the time, and shows itself once it arrives.
 */
function hasTime() {
    return Date.now() > 0;
}

function showList() {
    openEvent = null;
    ui.clear();
    if (events.length > 0 && !hasTime()) {
        ui.label("Waiting for the time", {y: 104, size: "medium"});
        ui.label("It comes from the phone", {y: 136, size: "small", color: "#9a9a9a"});
        return;
    }
    if (events.length === 0) {
        ui.label("No dates yet", {y: 96, size: "medium"});
        ui.label("Add them on the phone,", {y: 130, size: "small", color: "#9a9a9a"});
        ui.label("in the Custom tab", {y: 150, size: "small", color: "#9a9a9a"});
        return;
    }
    shown = ordered();
    ui.list(shown.map(event => shorten(event.name, 14) + ": " + describe(daysUntil(event.date))), showEvent);
}

function showEvent(index) {
    const event = shown[index];
    if (!event)
        return;
    openEvent = event;
    const days = daysUntil(event.date);
    ui.clear();
    ui.label(shorten(event.name, 20), {y: 60, size: "medium"});
    ui.label(days > 1 ? String(days) : describe(days), {y: 112, size: "large"});
    ui.label(days > 1 ? "days to go" : "", {y: 146, size: "small", color: "#9a9a9a"});
    ui.label(event.date, {y: 176, size: "small", color: "#9a9a9a"});
}

/**
 * The phone answers the ask sent on opening, since a message sent while the app was closed never arrives. A date the
 * user opened meanwhile stays open, showing its new details if it's still there.
 */
phone.onMessage(message => {
    storage.set("events", message);
    load();
    if (openEvent === null)
        return showList();
    const updated = events.find(event => event.name === openEvent.name && event.date === openEvent.date)
        || events.find(event => event.name === openEvent.name);
    if (!updated)
        return showList();
    shown = [updated];
    showEvent(0);
});

touch.onSwipe(direction => {
    if (direction === "down")
        showList();
});

if (!hasTime()) {
    const waitForTime = timers.every(2000, () => {
        if (!hasTime())
            return;
        timers.cancel(waitForTime);
        if (openEvent === null)
            showList();
    });
}

load();
showList();
phone.send("ask");
