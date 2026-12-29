// Count glasses of water for today, toward a goal set on the phone. The phone shows today's count on its Watch tab.
let count = 0;
let goal = Number(storage.get("goal") || "8");

/**
 * Before the phone has set the watch's time, the date isn't known, so the count goes on under the last day it had
 * rather than starting over under 1970.
 */
function today() {
    if (Date.now() === 0)
        return storage.get("day") || "";
    const now = new Date();
    return now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
}

function load() {
    count = storage.get("day") === today() ? Number(storage.get("count") || "0") : 0;
}

/** A new day starts from 0 even when the app stayed open past midnight. */
function startTodayIfNew() {
    if (storage.get("day") !== today())
        count = 0;
}

/**
 * The goal goes along, so the phone page can send a goal changed while the watch app was closed. The same message goes
 * when the app opens, since a goal sent while it was closed never arrives.
 */
function save() {
    storage.set("day", today());
    storage.set("count", String(count));
    phone.send({day: today(), count: count, goal: goal});
}

function render() {
    ui.clear();
    ui.arc({radius: 112, value: Math.min(count, goal), max: goal, color: "#5ab0ff"});
    ui.label(String(count), {y: 92, size: "large"});
    ui.label("of " + goal + " glasses", {y: 130, size: "small", color: "#9a9a9a"});
    ui.button("+1", {y: 178, width: 100, height: 44}, () => {
        startTodayIfNew();
        count++;
        save();
        haptics.pulse(count === goal ? "double" : "short");
        render();
    });
}

touch.onSwipe(direction => {
    startTodayIfNew();
    if (direction !== "down" || count === 0) {
        render();
        return;
    }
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
phone.send({day: today(), count: count, goal: goal});
