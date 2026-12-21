const PHASES = [
    { text: "Breathe in", seconds: 4, rising: true },
    { text: "Hold", seconds: 4, rising: null },
    { text: "Breathe out", seconds: 6, rising: false },
];
const STEPS_PER_SECOND = 10;

const ring = ui.arc({ x: 120, y: 120, radius: 100, value: 0, max: 100 });
const label = ui.label("", { x: 120, y: 120, size: "medium" });
let phaseIndex = 0;
let step = 0;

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
    if (progress >= 100) {
        phaseIndex = (phaseIndex + 1) % PHASES.length;
        startPhase();
    }
}

startPhase();
timers.every(1000 / STEPS_PER_SECOND, advance);
