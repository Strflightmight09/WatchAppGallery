// The notifications on the watch, newest first, with the whole message a tap away. Swipe down for the list again.
let items = [];

function ago(time) {
    const minutes = Math.max(0, Math.round((Date.now() - time) / 60000));
    if (minutes < 60)
        return minutes + " min ago";
    return Math.round(minutes / 60) + " h ago";
}

function shorten(text, length) {
    return text.length > length ? text.slice(0, length - 3) + "..." : text;
}

/**
 * Cuts a message into lines short enough for the watch, since labels don't wrap. A word longer than a line, like a
 * link, is cut into pieces that each fit. A conversation's messages come joined by line breaks, which count as spaces
 * here, since a label would draw a break as a second row over the next label.
 */
function toLines(text, width, count) {
    const words = [];
    text.split(/\s+/).filter(Boolean).forEach(word => {
        for (let start = 0; start < word.length; start += width)
            words.push(word.slice(start, start + width));
    });
    const lines = [];
    let line = "";
    words.forEach(word => {
        if (line && (line + " " + word).length > width) {
            lines.push(line);
            line = word;
        } else {
            line = line ? line + " " + word : word;
        }
    });
    if (line)
        lines.push(line);
    if (lines.length > count) {
        lines.length = count;
        lines[count - 1] = shorten(lines[count - 1] + "...", width);
    }
    return lines;
}

function showList() {
    try {
        items = notifications.list();
    } catch (error) {
        showPermissionOff();
        return;
    }
    ui.clear();
    if (items.length === 0) {
        ui.label("All caught up", {y: 108, size: "medium"});
        return;
    }
    ui.list(items.map(item => shorten(((item.sender || item.app) + ": " + item.text).replace(/\s+/g, " "), 24)), showItem);
}

function showItem(index) {
    const item = items[index];
    if (!item)
        return;
    ui.clear();
    ui.label(shorten(item.sender || item.app, 20), {y: 44, size: "medium"});
    ui.label(Date.now() === 0 || !item.time ? item.app : item.app + " - " + ago(item.time), {y: 68, size: "small", color: "#9a9a9a"});
    toLines(item.text, 22, 5).forEach((line, row) => ui.label(line, {y: 100 + row * 22, size: "small"}));
}

/** Shown when the user has switched this app's notifications permission off on the phone. */
function showPermissionOff() {
    ui.clear();
    ui.label("Permission off", {y: 92, size: "medium"});
    ui.label("Turn it on in the phone app,", {y: 124, size: "small", color: "#9a9a9a"});
    ui.label("in this app's Permissions", {y: 144, size: "small", color: "#9a9a9a"});
}

touch.onSwipe(direction => {
    if (direction === "down")
        showList();
});

showList();
