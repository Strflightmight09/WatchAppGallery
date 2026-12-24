// Your phone screen gestures, one tap each. Set them up in the phone app under Settings, Screen gestures.
function show(presets) {
    if (presets.length === 0) {
        ui.label("No gestures yet", {y: 100, size: "medium"});
        ui.label("Add some in the phone app", {y: 132, size: "small", color: "#9a9a9a"});
        return;
    }
    ui.list(presets.map(preset => preset.name), index => {
        try {
            if (gestures.perform(presets[index].id))
                haptics.pulse("short");
        } catch (error) {
            showPermissionOff();
        }
    });
}

/** Shown when the user has switched this app's gestures permission off on the phone. */
function showPermissionOff() {
    ui.clear();
    ui.label("Permission off", {y: 92, size: "medium"});
    ui.label("Turn it on in the phone app,", {y: 124, size: "small", color: "#9a9a9a"});
    ui.label("in this app's Permissions", {y: 144, size: "small", color: "#9a9a9a"});
}

try {
    show(gestures.list());
} catch (error) {
    showPermissionOff();
}
