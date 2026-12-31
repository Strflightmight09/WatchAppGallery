const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const hours = ui.label("--", { x: 120, y: 84, size: "large", color: "#2bd576" });
const minutes = ui.label("--", { x: 120, y: 138, size: "large" });
const day = ui.label("", { x: 120, y: 190, size: "small", color: "#9a9a9a" });

function twoDigits(value) {
    return String(value).padStart(2, "0");
}

face.onMinute(() => {
    const now = clock.now();
    hours.setText(twoDigits(now.getHours()));
    minutes.setText(twoDigits(now.getMinutes()));
    day.setText(`${DAYS[now.getDay()]} ${now.getDate()}`);
});
