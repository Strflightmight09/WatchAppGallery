// 25 minutes of focus, then 5 of rest. Swipe up to start over. Finished focus sessions are counted.
const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;
const FOCUS_COLOR = "#2bd576";
const BREAK_COLOR = "#5ab0ff";

let isFocus = true;
let secondsLeft = FOCUS_MINUTES * 60;
let ticker = null;
let ring = null;
let time = null;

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
    ring = ui.arc({radius: 112, value: secondsLeft, max: totalSeconds(), color: color});
    ui.label(isFocus ? "Focus" : "Break", {y: 62, size: "small", color: color});
    time = ui.label(format(secondsLeft), {y: 108, size: "large"});
    ui.label("Finished: " + finishedCount(), {y: 146, size: "small"});
    ui.button(ticker === null ? "Start" : "Pause", {y: 188, width: 100, height: 40}, toggle);
}

function stopTicking() {
    if (ticker !== null)
        timers.cancel(ticker);
    ticker = null;
}

function tick() {
    secondsLeft--;
    if (secondsLeft > 0) {
        time.setText(format(secondsLeft));
        ring.setValue(secondsLeft);
        return;
    }
    if (isFocus)
        storage.set("finished", String(finishedCount() + 1));
    haptics.pulse("double");
    isFocus = !isFocus;
    secondsLeft = totalSeconds();
    render();
}

function toggle() {
    if (ticker === null)
        ticker = timers.every(1000, tick);
    else
        stopTicking();
    render();
}

touch.onSwipe(direction => {
    if (direction !== "up")
        return;
    stopTicking();
    isFocus = true;
    secondsLeft = totalSeconds();
    render();
});

render();
