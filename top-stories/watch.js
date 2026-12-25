// The top Hacker News stories, fetched by the app's phone page and kept on the watch. The phone refreshes them about
// every half hour and whenever this app opens. Swipe down for the list again.
const STORY_COUNT = 8;
let titles = [];

function load() {
    const saved = storage.get("titles");
    titles = saved ? saved.split("\n") : [];
}

function shorten(text, length) {
    return text.length > length ? text.slice(0, length - 3) + "..." : text;
}

/** A word longer than a line, like a long name, is cut into pieces that each fit. */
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
    ui.clear();
    if (titles.length === 0) {
        ui.label("No stories yet", {y: 96, size: "medium"});
        ui.label("Open Top Stories in the", {y: 130, size: "small", color: "#9a9a9a"});
        ui.label("phone's Custom tab", {y: 150, size: "small", color: "#9a9a9a"});
        return;
    }
    ui.list(titles.map(title => shorten(title, 24)), showStory);
}

function showStory(index) {
    if (!titles[index])
        return;
    ui.clear();
    ui.label("Story " + (index + 1), {y: 52, size: "small", color: "#9a9a9a"});
    toLines(titles[index], 20, 5).forEach((line, row) => ui.label(line, {y: 84 + row * 24, size: "small"}));
}

phone.onMessage(message => {
    const story = JSON.parse(message);
    if (story.index === 0)
        titles = [];
    titles[story.index] = story.title;
    if (story.index === story.count - 1 || titles.length >= STORY_COUNT) {
        titles = titles.filter(Boolean);
        storage.set("titles", titles.join("\n"));
        showList();
    }
});

touch.onSwipe(direction => {
    if (direction === "down")
        showList();
});

load();
showList();
phone.send("refresh");
