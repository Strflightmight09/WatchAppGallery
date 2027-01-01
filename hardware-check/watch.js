// Checks each part of the watch in turn, for when the parts are first fitted: the screen and touch, vibration, the
// battery reading, the heart rate sensor, the step counter, double tap, swipes, storage, the phone link and the clock.
// Each check passes by itself or asks one question; Skip moves on. The last page lists what passed. Progress is saved
// after each check, so a check finished with the screen off, or the watch going home, doesn't lose what came before.
const GREY = "#9a9a9a";
const WAIT_SECONDS = 60;
/** The watch saves steps every five minutes, so that check waits longer. */
const LONG_WAIT_SECONDS = 360;
/**
 * The heart rate comes on the watch's own schedule, every 30 minutes with battery saver on, and double tap and swipes
 * need the screen on, so those checks wait until they pass or Skip is pressed.
 */
const NO_LIMIT = 0;
const PROGRESS_KEY = "progress";
const results = [];
let step = 0;
let waitTimer = null;
let swipeWanted = null;
let doubleTapWanted = false;

const checks = [
    {name: "Touch", start: checkTouch},
    {name: "Vibration", start: checkVibration},
    {name: "Battery", start: checkBattery},
    {name: "Heart rate", start: checkHeartRate},
    {name: "Steps", start: checkSteps},
    {name: "Double tap", start: checkDoubleTap},
    {name: "Swipe", start: checkSwipe},
    {name: "Storage", start: checkStorage},
    {name: "Phone", start: checkPhone},
    {name: "Clock", start: checkClock},
];

function currentName() {
    return step < checks.length ? checks[step].name : null;
}

function stopWaiting() {
    if (waitTimer !== null)
        timers.cancel(waitTimer);
    waitTimer = null;
    swipeWanted = null;
    doubleTapWanted = false;
}

function finish(passed, detail) {
    if (currentName() === null)
        return;
    stopWaiting();
    results.push({name: checks[step].name, passed, detail});
    step++;
    saveProgress();
    if (step < checks.length)
        show();
    else
        showResults();
}

function header(hint) {
    ui.clear();
    ui.label(`${step + 1} of ${checks.length}`, {y: 34, size: "small", color: GREY});
    ui.label(checks[step].name, {y: 62, size: "medium"});
    if (hint)
        ui.label(hint, {y: 98, size: "small", color: GREY});
}

function skipButton() {
    ui.button("Skip", {x: 120, y: 204, width: 90, height: 34}, () => finish(false, "skipped"));
}

/** Counts down in the corner, and fails the check once the time is up. */
function waitFor(what, seconds) {
    if (seconds === NO_LIMIT) {
        ui.label(`${what}, or press Skip`, {y: 172, size: "small", color: GREY});
        return;
    }
    let left = seconds || WAIT_SECONDS;
    const countdown = ui.label(`${what} ${left} s`, {y: 172, size: "small", color: GREY});
    waitTimer = timers.every(1000, () => {
        left--;
        countdown.setText(`${what} ${left} s`);
        if (left <= 0)
            finish(false, "nothing came");
    });
}

function show() {
    checks[step].start();
}

function checkTouch() {
    header(null);
    const tapped = [false, false, false, false];
    const count = ui.label("Tap all four: 0 of 4", {y: 98, size: "small", color: GREY});
    skipButton();
    [[80, 126], [160, 126], [80, 166], [160, 166]].forEach((place, index) => {
        ui.button(String(index + 1), {x: place[0], y: place[1], width: 64, height: 38}, () => {
            tapped[index] = true;
            const done = tapped.filter(isTapped => isTapped).length;
            count.setText(`Tap all four: ${done} of 4`);
            if (done === 4)
                finish(true, "all four");
        });
    });
}

function checkVibration() {
    header("Did the watch buzz?");
    haptics.pulse("long");
    ui.button("Again", {x: 120, y: 132, width: 100, height: 34}, () => haptics.pulse("long"));
    ui.button("Yes", {x: 80, y: 178, width: 70, height: 34}, () => finish(true, "felt"));
    ui.button("No", {x: 160, y: 178, width: 70, height: 34}, () => finish(false, "not felt"));
}

function checkBattery() {
    header("Reading the battery");
    const percent = sensors.battery();
    if (percent !== null)
        return finish(true, `${percent}%`);
    waitFor("Waiting");
    skipButton();
    const poll = timers.every(2000, () => {
        if (currentName() !== "Battery")
            return timers.cancel(poll);
        const reading = sensors.battery();
        if (reading !== null) {
            timers.cancel(poll);
            finish(true, `${reading}%`);
        }
    });
}

/** Reads a sensor, or null when its permission is switched off, so the check fails instead of the app stopping. */
function readSafely(read) {
    try {
        return read();
    } catch (error) {
        return undefined;
    }
}

function readHeartRate(callback) {
    try {
        sensors.heartRate(callback);
        return true;
    } catch (error) {
        return false;
    }
}

function checkHeartRate() {
    header("Wear it snugly and wait");
    waitFor("Waiting", NO_LIMIT);
    skipButton();
    const take = bpm => {
        if (currentName() === "Heart rate" && bpm !== null)
            finish(bpm > 30 && bpm < 220, `${bpm} bpm`);
    };
    if (!readHeartRate(take))
        return finish(false, "permission off");
    const poll = timers.every(2000, () => {
        if (currentName() !== "Heart rate")
            return timers.cancel(poll);
        readHeartRate(take);
    });
}

function checkSteps() {
    if (Date.now() === 0)
        return finish(false, "needs the time set");
    header("Walk around for a while");
    const start = readSafely(() => sensors.steps());
    if (start === undefined)
        return finish(false, "permission off");
    waitFor("Waiting", LONG_WAIT_SECONDS);
    skipButton();
    const poll = timers.every(2000, () => {
        if (currentName() !== "Steps")
            return timers.cancel(poll);
        const steps = readSafely(() => sensors.steps());
        if (steps !== undefined && steps > start) {
            timers.cancel(poll);
            finish(true, `${steps - start} steps`);
        }
    });
}

function checkDoubleTap() {
    header("Double tap the watch");
    doubleTapWanted = true;
    waitFor("Waiting", NO_LIMIT);
    skipButton();
}

function checkSwipe() {
    header("Swipe left");
    swipeWanted = "left";
    waitFor("Waiting", NO_LIMIT);
    skipButton();
}

function checkStorage() {
    header("Writing and reading");
    const value = String(Math.floor(Math.random() * 1000000));
    try {
        storage.set("check", value);
        finish(storage.get("check") === value, "write and read");
    } catch (error) {
        finish(false, "couldn't write");
    }
}

function checkPhone() {
    header("Sending to the phone");
    const isSent = phone.send("hardware check");
    finish(isSent, isSent ? "phone connected" : "phone not connected");
}

function checkClock() {
    header("Asking the time");
    finish(Date.now() > 0, Date.now() > 0 ? "set by the phone" : "not set yet");
}

function showResults() {
    const passed = results.filter(result => result.passed).length;
    const lines = results.map(result => `${result.passed ? "OK" : "--"} ${result.name}: ${result.detail}`);
    ui.list([`${passed} of ${results.length} passed`].concat(lines, ["Check again"]), index => {
        if (index === lines.length + 1) {
            results.length = 0;
            step = 0;
            saveProgress();
            show();
        }
    });
}

touch.onDoubleTap(() => {
    if (doubleTapWanted)
        finish(true, "felt by the sensor");
});

touch.onSwipe(direction => {
    if (swipeWanted !== null && direction === swipeWanted)
        finish(true, "seen");
});

/** Saved as the results so far; the check runs only on its own data, so a broken save just starts over. */
function saveProgress() {
    try {
        storage.set(PROGRESS_KEY, JSON.stringify(results));
    } catch (error) {
    }
}

function loadProgress() {
    try {
        const saved = JSON.parse(storage.get(PROGRESS_KEY) || "[]");
        const usable = Array.isArray(saved) && saved.length < checks.length ? saved : [];
        for (let index = 0; index < usable.length && usable[index] && usable[index].name === checks[index].name; index++)
            results.push({name: usable[index].name, passed: usable[index].passed === true, detail: String(usable[index].detail)});
    } catch (error) {
    }
    step = results.length;
}

loadProgress();
show();
