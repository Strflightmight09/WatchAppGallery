// Pick hours and minutes from now, and the watch rings you then, even with the app closed.
let hours = 0;
let minutes = 15;

function describe() {
    return (hours > 0 ? hours + " h " : "") + minutes + " min";
}

function render() {
    ui.clear();
    const waiting = storage.get("waitingUntil");
    if (waiting && Date.now() === 0) {
        ui.label("A reminder is set", {y: 70, size: "small", color: "#9a9a9a"});
        ui.label("Waiting for the time", {y: 104, size: "medium"});
        ui.button("Cancel", {y: 160, width: 120, height: 44}, cancel);
        return;
    }
    if (waiting && Number(waiting) > Date.now()) {
        const left = Math.max(1, Math.round((Number(waiting) - Date.now()) / 60000));
        ui.label("Ringing in", {y: 70, size: "small", color: "#9a9a9a"});
        ui.label(left + " min", {y: 104, size: "large"});
        ui.button("Cancel", {y: 160, width: 120, height: 44}, cancel);
        return;
    }
    ui.label("Remind me in", {y: 36, size: "small", color: "#9a9a9a"});
    ui.wheel({x: 60, y: 104, max: 23, value: hours}, value => { hours = value; });
    ui.wheel({x: 180, y: 104, max: 59, value: minutes}, value => { minutes = value; });
    ui.label("h", {x: 92, y: 104, size: "small"});
    ui.label("m", {x: 212, y: 104, size: "small"});
    ui.button("Set", {y: 184, width: 110, height: 40}, set);
}

function set() {
    const seconds = (hours * 60 + minutes) * 60;
    if (seconds === 0)
        return;
    const message = "Reminder: " + describe() + " are up";
    try {
        timers.wakeIn(seconds, message);
    } catch (error) {
        showProblem(error.message);
        return;
    }
    storage.set("waitingUntil", String(Date.now() + seconds * 1000));
    storage.set("message", message);
    haptics.pulse("double");
    render();
}

/** Says why the reminder couldn't be set, like the background timers permission being off on the phone. */
function showProblem(message) {
    ui.clear();
    ui.label("Can't set it", {y: 60, size: "medium"});
    toLines(message, 22).forEach((line, row) => ui.label(line, {y: 96 + row * 22, size: "small", color: "#9a9a9a"}));
    ui.button("Back", {y: 184, width: 110, height: 40}, render);
}

/** Splits text at spaces into lines of at most width letters, three at most. */
function toLines(text, width) {
    const lines = [];
    text.split(" ").forEach(word => {
        const last = lines.length - 1;
        if (last >= 0 && (lines[last] + " " + word).length <= width)
            lines[last] += " " + word;
        else
            lines.push(word);
    });
    return lines.slice(0, 3);
}

/**
 * Counts the minutes left down while the app is open, so the number on the screen doesn't stay where it started. Once
 * the time has passed the wheels come back once, and are left alone after that while they're turned.
 */
function refreshWhileWaiting() {
    const waiting = storage.get("waitingUntil");
    if (!waiting)
        return;
    if (Date.now() > 0 && Number(waiting) <= Date.now())
        storage.set("waitingUntil", "");
    render();
}

/**
 * Sets the wake-up again for a reminder still to come, since updating the app or changing its permissions takes the
 * watch's wake-up away while the reminder stays saved here.
 */
function setWakeAgain() {
    const waiting = Number(storage.get("waitingUntil"));
    if (!(waiting > Date.now() && Date.now() > 0))
        return;
    try {
        timers.wakeAt(waiting, storage.get("message") || "Reminder");
    } catch (error) {
        storage.set("waitingUntil", "");
        showProblem("It won't ring: " + error.message);
    }
}

function cancel() {
    timers.cancelWake();
    storage.set("waitingUntil", "");
    render();
}

render();
setWakeAgain();
timers.every(30000, refreshWhileWaiting);
if (Date.now() === 0) {
    const waitForTime = timers.every(2000, () => {
        if (Date.now() === 0)
            return;
        timers.cancel(waitForTime);
        render();
        setWakeAgain();
    });
}
