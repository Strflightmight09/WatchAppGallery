// Watch the moves, then swipe them back in the same order. Each round adds one more.
const ACCENT = "#2bd576";
const MOVES = ["up", "right", "down", "left"];
const NAMES = {up: "Up", right: "Right", down: "Down", left: "Left"};
const SHOW_MILLISECONDS = 650;
const GAP_MILLISECONDS = 250;

let sequence = [];
let position = 0;
let isPlayingBack = false;
let prompt = null;
let status = null;

function best() {
    return Number(storage.get("best") || "0");
}

function render(statusText) {
    ui.clear();
    ui.label("Best " + best(), {y: 46, size: "small", color: ACCENT});
    prompt = ui.label("", {y: 112, size: "large"});
    status = ui.label(statusText, {y: 168, size: "small"});
}

function showSequence(step) {
    if (step === sequence.length) {
        prompt.setText("?");
        status.setText("Your turn");
        isPlayingBack = false;
        position = 0;
        return;
    }
    prompt.setText(NAMES[sequence[step]]);
    haptics.pulse("short");
    timers.after(SHOW_MILLISECONDS, () => {
        prompt.setText("");
        timers.after(GAP_MILLISECONDS, () => showSequence(step + 1));
    });
}

function nextRound() {
    sequence.push(MOVES[Math.floor(Math.random() * MOVES.length)]);
    isPlayingBack = true;
    render("Round " + sequence.length);
    timers.after(700, () => showSequence(0));
}

function start() {
    sequence = [];
    nextRound();
}

function gameOver() {
    const score = sequence.length - 1;
    if (score > best())
        storage.set("best", String(score));
    haptics.pulse("long");
    ui.clear();
    ui.label("Score " + score, {y: 96, size: "large"});
    ui.label("Best " + best(), {y: 136, size: "small", color: ACCENT});
    ui.button("Again", {y: 184, width: 100, height: 40}, start);
}

touch.onSwipe(direction => {
    if (isPlayingBack || sequence.length === 0)
        return;
    if (direction !== sequence[position]) {
        gameOver();
        sequence = [];
        return;
    }
    prompt.setText(NAMES[direction]);
    position++;
    if (position === sequence.length) {
        haptics.pulse("double");
        isPlayingBack = true;
        timers.after(600, nextRound);
    }
});

ui.label("Simon", {y: 80, size: "large", color: ACCENT});
ui.label("Swipe the moves back", {y: 124, size: "small"});
ui.button("Start", {y: 184, width: 100, height: 40}, start);
