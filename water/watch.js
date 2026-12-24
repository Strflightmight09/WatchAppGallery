// Count glasses of water for today, toward a goal set on the phone. The phone shows today's count on its Watch tab.
let count = 0;
let goal = Number(storage.get("goal") || "8");

function today() {
    const now = new Date();
    return now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
}

function load() {
    count = storage.get("day") === today() ? Number(storage.get("count") || "0") : 0;
}

function save() {
    storage.set("day", today());
    storage.set("count", String(count));
    phone.send({day: today(), count: count});
}

function render() {
    ui.clear();
    ui.arc({radius: 112, value: Math.min(count, goal), max: goal, color: "#5ab0ff"});
    ui.label(String(count), {y: 92, size: "large"});
    ui.label("of " + goal + " glasses", {y: 130, size: "small", color: "#9a9a9a"});
    ui.button("+1", {y: 178, width: 100, height: 44}, () => {
        count++;
        save();
        haptics.pulse(count === goal ? "double" : "short");
        render();
    });
}

touch.onSwipe(direction => {
    if (direction !== "down" || count === 0)
        return;
    count--;
    save();
    render();
});

phone.onMessage(message => {
    const newGoal = Number(message);
    if (newGoal > 0 && newGoal <= 30) {
        goal = newGoal;
        storage.set("goal", String(goal));
        render();
    }
});

load();
render();
