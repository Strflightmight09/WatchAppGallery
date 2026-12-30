// Steps and heart rate over the last hour, from the watch's five-minute health records.
function render() {
    if (Date.now() === 0) {
        ui.clear();
        ui.label("Needs the time", {y: 100, size: "medium"});
        ui.label("Connect the phone to set it", {y: 132, size: "small", color: "#9a9a9a"});
        return;
    }
    let records;
    try {
        records = health.records(Date.now() - 60 * 60 * 1000);
    } catch (error) {
        showPermissionOff();
        return;
    }
    ui.clear();
    if (records.length === 0) {
        ui.label("No records yet", {y: 100, size: "medium"});
        ui.label("The watch writes one every 5 minutes", {y: 132, size: "small", color: "#9a9a9a"});
        return;
    }
    const steps = records.reduce((total, record) => total + record.steps, 0);
    const rates = records.map(record => record.heartRate).filter(rate => rate !== null);
    ui.arc({radius: 112, value: Math.min(steps, 1000), max: 1000, color: "#2bd576"});
    ui.label("Last hour", {y: 46, size: "small", color: "#9a9a9a"});
    ui.label(String(steps), {y: 88, size: "large"});
    ui.label("steps", {y: 118, size: "small", color: "#9a9a9a"});
    if (rates.length > 0) {
        const lowest = Math.min.apply(null, rates);
        const highest = Math.max.apply(null, rates);
        ui.label("Heart " + lowest + "-" + highest + " bpm", {y: 160, size: "small"});
    } else {
        ui.label("No heart rate yet", {y: 160, size: "small", color: "#9a9a9a"});
    }
}

/** Shown when the user has switched this app's health history permission off on the phone. */
function showPermissionOff() {
    ui.clear();
    ui.label("Permission off", {y: 92, size: "medium"});
    ui.label("Turn it on in the phone app,", {y: 124, size: "small", color: "#9a9a9a"});
    ui.label("in this app's Permissions", {y: 144, size: "small", color: "#9a9a9a"});
}

timers.every(60 * 1000, render);
render();
