// What's playing on the phone, with play or pause, skip back and forward, and volume.
let title = null;
let artist = null;
let playButtonState = null;

function shorten(text, length) {
    return text.length > length ? text.slice(0, length - 3) + "..." : text;
}

function render() {
    let playback;
    try {
        playback = media.state();
    } catch (error) {
        showPermissionOff();
        return;
    }
    playButtonState = playback.state;
    ui.clear();
    ui.arc({radius: 112, value: playback.volume, max: 100, color: "#2bd576"});
    title = ui.label(playback.state === "nothing" ? "Nothing playing" : shorten(playback.title || "Unknown", 18), {y: 66, size: "medium"});
    artist = ui.label(shorten(playback.artist || playback.app || "", 22), {y: 92, size: "small", color: "#9a9a9a"});
    ui.button("<<", {x: 56, y: 122, width: 56, height: 44}, () => send("previous"));
    ui.button(playback.state === "playing" ? "||" : ">", {x: 120, y: 122, width: 56, height: 44}, () => send(playButtonState === "playing" ? "pause" : "play"));
    ui.button(">>", {x: 184, y: 122, width: 56, height: 44}, () => send("next"));
    ui.button("-", {x: 88, y: 176, width: 56, height: 36}, () => send("volumeDown"));
    ui.button("+", {x: 152, y: 176, width: 56, height: 36}, () => send("volumeUp"));
}

function send(control) {
    try {
        media.control(control);
    } catch (error) {
        showPermissionOff();
        return;
    }
    haptics.pulse("short");
    showSoon();
}

let pendingRefresh = null;

/** Shows the change once the phone has made it. Quick presses share one refresh, since apps have only a few timers. */
function showSoon() {
    if (pendingRefresh !== null)
        timers.cancel(pendingRefresh);
    pendingRefresh = timers.after(600, () => {
        pendingRefresh = null;
        render();
    });
}

/** Shown when the user has switched this app's media permission off on the phone. */
function showPermissionOff() {
    ui.clear();
    ui.label("Permission off", {y: 92, size: "medium"});
    ui.label("Turn it on in the phone app,", {y: 124, size: "small", color: "#9a9a9a"});
    ui.label("in this app's Permissions", {y: 144, size: "small", color: "#9a9a9a"});
}

timers.every(3000, render);
render();
