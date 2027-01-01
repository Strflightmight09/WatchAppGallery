// Your phone screen gestures, one tap each. Set them up on the Gestures page in the phone app's Custom tab.
const GREY = "#9a9a9a";
let shownNames = null;

/** Shown when the user has switched this app's gestures permission off on the phone. */
function showPermissionOff() {
    ui.clear();
    ui.label("Permission off", {y: 92, size: "medium"});
    ui.label("Turn it on in the phone app,", {y: 124, size: "small", color: GREY});
    ui.label("in this app's Permissions", {y: 144, size: "small", color: GREY});
}

/** The list comes back by itself at the next refresh, a few seconds later, since nothing on it changed. */
function showNotSent() {
    ui.clear();
    shownNames = null;
    ui.label("Phone not connected", {y: 100, size: "medium"});
    ui.label("Connect it and try again", {y: 132, size: "small", color: GREY});
}

/** The list is drawn again only when the gestures or their ids change, so a tap doesn't land on a row that moved. */
function show() {
    let presets;
    try {
        presets = gestures.list();
    } catch (error) {
        showPermissionOff();
        return false;
    }
    const names = JSON.stringify(presets.map(preset => [preset.id, preset.name]));
    if (names === shownNames)
        return true;
    shownNames = names;
    ui.clear();
    if (presets.length === 0) {
        ui.label("No gestures yet", {y: 100, size: "medium"});
        ui.label("Add some in the Custom tab", {y: 132, size: "small", color: GREY});
        return true;
    }
    ui.list(presets.map(preset => preset.name), index => {
        try {
            if (gestures.perform(presets[index].id))
                haptics.pulse("short");
            else
                showNotSent();
        } catch (error) {
            showPermissionOff();
        }
    });
    return true;
}

if (show()) {
    const refresh = timers.every(3000, () => {
        if (!show())
            timers.cancel(refresh);
    });
}
