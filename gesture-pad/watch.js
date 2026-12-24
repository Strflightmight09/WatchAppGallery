// Your phone screen gestures, one tap each. Set them up in the phone app under Settings, Screen gestures.
const presets = gestures.list();

if (presets.length === 0) {
    ui.label("No gestures yet", {y: 100, size: "medium"});
    ui.label("Add some in the phone app", {y: 132, size: "small", color: "#9a9a9a"});
} else {
    ui.list(presets.map(preset => preset.name), index => {
        if (gestures.perform(presets[index].id))
            haptics.pulse("short");
    });
}
