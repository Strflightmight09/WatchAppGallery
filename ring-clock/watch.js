// Hours on the inner ring and minutes on the outer one, with the time and today's steps in the middle.
const MINUTE_COLOR = "#2bd576";
const HOUR_COLOR = "#5ab0ff";

const minutes = ui.arc({radius: 112, value: 0, max: 60, color: MINUTE_COLOR});
const hours = ui.arc({radius: 92, value: 0, max: 12, color: HOUR_COLOR});
const time = ui.label("--:--", {y: 110, size: "large"});
const steps = ui.label(sensors.steps() + " steps", {y: 150, size: "small"});

face.onMinute(() => {
    const now = clock.now();
    const hour = now.getHours() % 12;
    minutes.setValue(now.getMinutes());
    hours.setValue(hour === 0 ? 12 : hour);
    time.setText(now.getHours() + ":" + (now.getMinutes() < 10 ? "0" : "") + now.getMinutes());
    steps.setText(sensors.steps() + " steps");
});

// Steps count on before the phone sets the watch's time, when the minute doesn't tick yet.
timers.every(60000, () => steps.setText(sensors.steps() + " steps"));
