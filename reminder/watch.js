// Pick hours and minutes from now, and the watch rings you then, even with the app closed.
let hours = 0;
let minutes = 15;

function describe() {
    return (hours > 0 ? hours + " h " : "") + minutes + " min";
}

function render() {
    ui.clear();
    const waiting = storage.get("waitingUntil");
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
    timers.wakeIn(seconds, "Reminder: " + describe() + " are up");
    storage.set("waitingUntil", String(Date.now() + seconds * 1000));
    haptics.pulse("double");
    render();
}

function cancel() {
    timers.cancelWake();
    storage.set("waitingUntil", "");
    render();
}

render();
