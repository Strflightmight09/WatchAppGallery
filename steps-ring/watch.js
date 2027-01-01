const STEP_GOAL = 8000;

const ring = ui.arc({ x: 120, y: 120, radius: 108, value: 0, max: STEP_GOAL });
const time = ui.label("--:--", { x: 120, y: 108, size: "large" });
const steps = ui.label(`${sensors.steps()} steps`, { x: 120, y: 156, size: "small", color: "#2bd576" });
ring.setValue(Math.min(sensors.steps(), STEP_GOAL));

function twoDigits(value) {
    return String(value).padStart(2, "0");
}

function showSteps() {
    const stepCount = sensors.steps();
    steps.setText(`${stepCount} steps`);
    ring.setValue(Math.min(stepCount, STEP_GOAL));
}

face.onMinute(() => {
    const now = clock.now();
    time.setText(`${twoDigits(now.getHours())}:${twoDigits(now.getMinutes())}`);
    showSteps();
});

// Steps count on before the phone sets the watch's time, when the minute doesn't tick yet.
timers.every(60000, showSteps);
