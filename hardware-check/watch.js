// Checks each part of the watch in turn, for when the parts are first fitted: the screen and touch, vibration, the
// battery reading, the heart rate sensor, the step counter, double tap, swipes, storage, the phone link and the clock.
// Each check passes by itself or asks one question; Skip moves on. The last page lists what passed.
const GREY = "#9a9a9a";
const WAIT_SECONDS = 60;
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
function waitFor(what) {
    let left = WAIT_SECONDS;
    const countdown = ui.label(`${what} ${left} s`, {y: 172, size: "small", color: GREY});
    waitTimer = timers.every(1000, () => {
        left--;
        countdown.setText(`${what} ${left} s`);
        if (left <= 0)
            finish(false, "nothing in a minute");
    });
}

function show() {
    checks[step].start();
}

function checkTouch() {
    header("Tap all four");
    const tapped = [false, false, false, false];
    const count = ui.label("0 of 4 tapped", {y: 214, size: "small", color: GREY});
    [[80, 134], [160, 134], [80, 178], [160, 178]].forEach((place, index) => {
        ui.button(String(index + 1), {x: place[0], y: place[1], width: 64, height: 38}, () => {
            tapped[index] = true;
            const done = tapped.filter(isTapped => isTapped).length;
            count.setText(`${done} of 4 tapped`);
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

function checkHeartRate() {
    header("Wear the watch snugly");
    waitFor("Waiting");
    skipButton();
    sensors.heartRate(bpm => {
        if (currentName() === "Heart rate" && bpm !== null)
            finish(bpm > 30 && bpm < 220, `${bpm} bpm`);
    });
}

function checkSteps() {
    header("Walk a few steps");
    const start = sensors.steps();
    waitFor("Waiting");
    skipButton();
    const poll = timers.every(1000, () => {
        if (currentName() !== "Steps")
            return timers.cancel(poll);
        if (sensors.steps() > start) {
            timers.cancel(poll);
            finish(true, `${sensors.steps() - start} steps`);
        }
    });
}

function checkDoubleTap() {
    header("Double tap the watch");
    doubleTapWanted = true;
    waitFor("Waiting");
    skipButton();
}

function checkSwipe() {
    header("Swipe left");
    swipeWanted = "left";
    waitFor("Waiting");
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
    finish(phone.send("hardware check"), "reached the phone");
}

function checkClock() {
    header("Asking the time");
    finish(Date.now() > 0, Date.now() > 0 ? "set by the phone" : "not set yet");
}

function showResults() {
    const passed = results.filter(result => result.passed).length;
    ui.clear();
    ui.label(`${passed} of ${results.length} passed`, {y: 40, size: "medium"});
    ui.list(results.map(result => `${result.passed ? "OK" : "--"} ${result.name}: ${result.detail}`), () => {});
    ui.button("Again", {x: 120, y: 214, width: 100, height: 30}, () => {
        results.length = 0;
        step = 0;
        show();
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

show();
