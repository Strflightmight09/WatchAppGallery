// A short breathing session: breathe in with the ring, hold, and breathe out, for 5 rounds of about a minute in all.
// The session ends by itself, so a watch left with it open doesn't go on buzzing; Again starts another.
const PHASES = [
    { text: "Breathe in", seconds: 4, rising: true },
    { text: "Hold", seconds: 4, rising: null },
    { text: "Breathe out", seconds: 6, rising: false },
];
const STEPS_PER_SECOND = 10;
const ROUNDS = 5;

let ring = null;
let label = null;
let ticker = null;
let phaseIndex = 0;
let step = 0;
let round = 1;

function startSession() {
    ui.clear();
    ring = ui.arc({ x: 120, y: 120, radius: 100, value: 0, max: 100 });
    label = ui.label("", { x: 120, y: 120, size: "medium" });
    phaseIndex = 0;
    round = 1;
    startPhase();
    ticker = timers.every(1000 / STEPS_PER_SECOND, advance);
}

function startPhase() {
    const phase = PHASES[phaseIndex];
    label.setText(phase.text);
    haptics.pulse(phase.rising === null ? "short" : "long");
    step = 0;
}

function advance() {
    const phase = PHASES[phaseIndex];
    step += 1;
    const progress = Math.min(100, Math.round(100 * step / (phase.seconds * STEPS_PER_SECOND)));
    if (phase.rising === true)
        ring.setValue(progress);
    if (phase.rising === false)
        ring.setValue(100 - progress);
    if (progress < 100)
        return;
    phaseIndex = (phaseIndex + 1) % PHASES.length;
    if (phaseIndex === 0 && ++round > ROUNDS)
        return finish();
    startPhase();
}

function finish() {
    timers.cancel(ticker);
    ticker = null;
    haptics.pulse("double");
    ui.clear();
    ui.label("Done", { y: 100, size: "large" });
    ui.button("Again", { y: 170, width: 100, height: 36 }, startSession);
}

startSession();
