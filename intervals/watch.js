// Rounds of work and rest for a workout. Set the seconds with the wheels, then start; the watch buzzes at each change.
// Work takes at least a second, and the last round ends without a rest. While a workout runs, a double tap, which a
// jump or a clap can set off, is kept from sending the watch home; swipe down to stop.
const WORK_COLOR = "#2bd576";
const REST_COLOR = "#ffb340";
const ROUNDS = 8;

let workSeconds = Number(storage.get("work") || "40");
let restSeconds = Number(storage.get("rest") || "20");
let round = 1;
let isWork = true;
let secondsLeft = 0;
let ticker = null;
let ring = null;
let countdown = null;

function showSetup() {
    ui.clear();
    ui.label("Work", {x: 88, y: 58, size: "small", color: WORK_COLOR});
    ui.label("Rest", {x: 152, y: 58, size: "small", color: REST_COLOR});
    const workWheel = ui.wheel({x: 88, y: 112, max: 59, value: workSeconds}, value => {
        workSeconds = Math.max(value, 1);
        if (value === 0)
            workWheel.setValue(1);
    });
    ui.wheel({x: 152, y: 112, max: 59, value: restSeconds}, value => { restSeconds = value; });
    ui.label(ROUNDS + " rounds", {y: 160, size: "small"});
    ui.button("Start", {y: 196, width: 100, height: 36}, start);
}

function start() {
    storage.set("work", String(workSeconds));
    storage.set("rest", String(restSeconds));
    round = 1;
    beginPhase(true);
    ticker = timers.every(1000, tick);
    touch.onDoubleTap(() => {});
}

function beginPhase(work) {
    isWork = work;
    secondsLeft = work ? workSeconds : restSeconds;
    const color = work ? WORK_COLOR : REST_COLOR;
    ui.clear();
    ring = ui.arc({radius: 112, value: secondsLeft, max: Math.max(secondsLeft, 1), color: color});
    ui.label(work ? "Work" : "Rest", {y: 64, size: "small", color: color});
    countdown = ui.label(String(secondsLeft), {y: 112, size: "large"});
    ui.label("Round " + round + " of " + ROUNDS, {y: 156, size: "small"});
    haptics.pulse(work ? "long" : "short");
}

function tick() {
    secondsLeft--;
    if (secondsLeft > 0) {
        countdown.setText(String(secondsLeft));
        ring.setValue(secondsLeft);
        return;
    }
    if (isWork && restSeconds > 0 && round < ROUNDS) {
        beginPhase(false);
    } else if (round < ROUNDS) {
        round++;
        beginPhase(true);
    } else {
        finish();
    }
}

function finish() {
    timers.cancel(ticker);
    ticker = null;
    touch.onDoubleTap(null);
    haptics.pulse("double");
    ui.clear();
    ui.label("Done", {y: 100, size: "large", color: WORK_COLOR});
    ui.button("Again", {y: 170, width: 100, height: 36}, showSetup);
}

touch.onSwipe(direction => {
    if (direction !== "down" || ticker === null)
        return;
    timers.cancel(ticker);
    ticker = null;
    touch.onDoubleTap(null);
    showSetup();
});

showSetup();
