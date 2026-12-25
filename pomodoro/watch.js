// 25 minutes of focus, then 5 of rest. Swipe up to start over. Finished focus sessions are counted. A running period
// keeps going after the app closes, and the watch rings when it ends; a paused one keeps its time left.
const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;
const FOCUS_COLOR = "#2bd576";
const BREAK_COLOR = "#5ab0ff";

let isFocus = storage.get("isFocus") !== "false";
let secondsLeft = Number(storage.get("pausedSecondsLeft") || "0") || totalSeconds();
let ticker = null;
let ring = null;
let time = null;
let ringNote = "";

function totalSeconds() {
    return (isFocus ? FOCUS_MINUTES : BREAK_MINUTES) * 60;
}

function format(seconds) {
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return minutes + ":" + (rest < 10 ? "0" : "") + rest;
}

function finishedCount() {
    return Number(storage.get("finished") || "0");
}

function render() {
    ui.clear();
    const color = isFocus ? FOCUS_COLOR : BREAK_COLOR;
    if (ringNote)
        ui.label(ringNote, {y: 34, size: "small", color: "#9a9a9a"});
    ring = ui.arc({radius: 112, value: secondsLeft, max: totalSeconds(), color: color});
    ui.label(isFocus ? "Focus" : "Break", {y: 62, size: "small", color: color});
    time = ui.label(format(secondsLeft), {y: 108, size: "large"});
    ui.label("Finished: " + finishedCount(), {y: 146, size: "small"});
    ui.button(ticker === null ? "Start" : "Pause", {y: 188, width: 100, height: 40}, toggle);
}

/**
 * Has the watch ring a second after the period ends, in case the app is closed by then. That fails when the background
 * timers permission is off, the watch has no clock yet or too many apps wait to wake up; the timer still runs while
 * the app is open, and a note on the screen says it won't ring once closed.
 */
function setRing() {
    try {
        timers.wakeIn(secondsLeft + 1, isFocus ? "Focus is over, time for a break" : "Break is over, back to focus");
        ringNote = "";
    } catch (error) {
        ringNote = "No ring once closed";
    }
}

/** Runs the period on until the given time, now plus the time left unless it says otherwise. */
function startTicking(endsAt) {
    const end = endsAt || Date.now() + secondsLeft * 1000;
    secondsLeft = Math.max(1, Math.round((end - Date.now()) / 1000));
    storage.set("endsAt", String(end));
    storage.set("pausedSecondsLeft", "");
    storage.set("isFocus", String(isFocus));
    setRing();
    ticker = timers.every(1000, tick);
}

function stopTicking() {
    if (ticker !== null)
        timers.cancel(ticker);
    ticker = null;
    storage.set("endsAt", "");
    timers.cancelWake();
    ringNote = "";
}

function tick() {
    const endsAt = Number(storage.get("endsAt") || "0");
    secondsLeft = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
    if (secondsLeft > 0) {
        time.setText(format(secondsLeft));
        ring.setValue(secondsLeft);
        return;
    }
    finishPeriod();
}

function switchPeriod() {
    if (isFocus)
        storage.set("finished", String(finishedCount() + 1));
    isFocus = !isFocus;
    secondsLeft = totalSeconds();
    storage.set("isFocus", String(isFocus));
}

function finishPeriod() {
    stopTicking();
    switchPeriod();
    haptics.pulse("double");
    startTicking();
    render();
}

/**
 * A period that ended while the app was closed rang then, and the next one began right away, so it is counted from
 * then. If that one is over too, it waits for Start with its full time.
 */
function resumeAfterClosed(endedAt) {
    storage.set("endsAt", "");
    switchPeriod();
    const nextEnd = endedAt + totalSeconds() * 1000;
    if (nextEnd > Date.now())
        startTicking(nextEnd);
    render();
}

/** A paused period keeps its time left, also once the app is closed and opened again. */
function toggle() {
    if (ticker === null)
        startTicking();
    else {
        stopTicking();
        storage.set("pausedSecondsLeft", String(secondsLeft));
    }
    render();
}

touch.onSwipe(direction => {
    if (direction !== "up")
        return;
    stopTicking();
    isFocus = true;
    secondsLeft = totalSeconds();
    storage.set("isFocus", "true");
    storage.set("pausedSecondsLeft", "");
    render();
});

const savedEnd = Number(storage.get("endsAt") || "0");
if (savedEnd > Date.now()) {
    secondsLeft = Math.max(1, Math.round((savedEnd - Date.now()) / 1000));
    ticker = timers.every(1000, tick);
    render();
} else if (savedEnd > 0) {
    resumeAfterClosed(savedEnd);
} else {
    render();
}
