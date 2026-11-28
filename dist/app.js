const el = id => document.getElementById(id);
const localTime = date => date.toLocaleTimeString([], {hour: "numeric", minute: "2-digit"});
const timeInput = date => [date.getHours(), date.getMinutes()].map(n => String(n).padStart(2, "0")).join(":");
const future = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const planner = el("planner");
let demoNow = null;
let activeSearch = null;

for (const id of ["origin", "destination"]) {
  el(id).add(new Option("Select a building", ""));
  for (const building of campus.buildings) el(id).add(new Option(building, building));
}

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function mapLink() {
  const link = node("a", "Open Carleton campus map");
  link.href = campus.campusMapUrl;
  link.target = "_blank";
  link.rel = "noopener";
  return link;
}

function card({spot, minutes, leave, inbound, outbound, estimated}) {
  const element = node("article", "", "card");
  element.append(node("h3", spot.name), node("p", spot.building, "meta"));
  if (minutes !== null) {
    const estimate = node("div", "", "estimate");
    estimate.append(node("span", (estimated ? "About " : "") + minutes + " min to study", "minutes"), node("strong", "Leave by " + localTime(leave)));
    element.append(estimate, node("p", (estimated ? "Estimated walks · " : "") + inbound + " min walk there · " + outbound + " min to class · 5 min arrival buffer", "meta"));
  } else if (activeSearch) {
    element.append(node("p", "Study time unavailable until both walks are measured.", "meta"));
  }
  const tags = node("div", "", "tags");
  tags.append(
    node("span", spot.outlets === true ? "Outlets" : spot.outlets === false ? "No outlets" : "Outlets unknown", "chip " + (spot.outlets === true ? "outlets" : "neutral")),
    node("span", spot.quiet === true ? "Quiet" : spot.quiet === false ? "Can be noisy" : "Noise level unknown", "chip " + (spot.quiet === true ? "quiet" : "neutral"))
  );
  if (spot.hours) tags.append(node("span", spot.hours, "chip neutral"));
  if (spot.fictional) tags.append(node("span", "Fictional demo spot", "chip neutral"));
  element.append(tags);
  const details = node("details");
  details.append(node("summary", "View directions"), node("p", spot.landmark ?? (spot.fictional ? "This spot is fictional." : "A landmark is unavailable.")), mapLink());
  element.append(details);
  return element;
}

function render() {
  const results = el("results");
  results.replaceChildren();
  if (!activeSearch) {
    el("summary").textContent = "Drop-in spots from the starter dataset";
    for (const spot of campus.studySpots.filter(spot => spot.access === "drop-in")) results.append(card({spot, minutes: null}));
    return;
  }
  const {matches, untimed} = recommend(demoNow ? demoCampus : campus, activeSearch);
  if (!demoNow) results.append(node("p", "Walking times are rough estimates. Allow extra time for your route.", "note"));
  el("summary").textContent = matches.length + (matches.length === 1 ? " timed match" : " timed matches");
  if (demoNow) results.append(node("p", "Demo mode · Simulated walking times and one fictional study spot.", "note"));
  if (!matches.length) {
    const reason = untimed.length
      ? "Walking times are missing for the selected buildings. You can still view the matching drop-in spots and campus map."
      : "No study spots fit this time window and these filters. Try changing your time or preferences.";
    results.append(node("p", reason, "card"));
  }
  for (const option of [...matches, ...untimed]) results.append(card(option));
}

function search() {
  const now = demoNow ?? new Date();
  const end = new Date(now);
  const [hour, minute] = el("start").value.split(":").map(Number);
  end.setHours(hour, minute, 0, 0);
  if (demoNow && end < now) end.setDate(end.getDate() + 1);
  el("start").setCustomValidity(end > now ? "" : "Choose a class start time later today.");
  if (!planner.reportValidity()) return false;
  activeSearch = {
    origin: el("origin").value, destination: el("destination").value, now, end,
    quiet: el("quiet").checked, outlets: el("outlets").checked
  };
  render();
  return true;
}

planner.addEventListener("submit", event => {
  event.preventDefault();
  search();
});
el("start").addEventListener("input", () => el("start").setCustomValidity(""));
el("demo").addEventListener("click", () => {
  if (demoNow) {
    demoNow = null;
    activeSearch = null;
    planner.reset();
    el("start").setCustomValidity("");
    el("demo").textContent = "Try a 40-minute demo";
    render();
    return;
  }
  demoNow = new Date();
  demoNow.setHours(13, 55, 0, 0);
  el("origin").value = campus.buildings[0];
  el("destination").value = campus.buildings[1];
  el("start").value = timeInput(future(demoNow, 40));
  el("quiet").checked = false;
  el("outlets").checked = true;
  el("demo").textContent = "Exit demo";
  search();
});

function reply(question) {
  const q = question.toLowerCase().replace(/[?!.,]/g, "").trim();
  const duration = q.match(/^(?:(?:what if|can you check if) )?(?:i (?:only )?have )?(\d{1,3})\s*(?:min|mins|minute|minutes)(?: left| before class)?$/);
  const data = demoNow ? demoCampus : campus;
  const available = activeSearch
    ? recommend(data, activeSearch)
    : {matches: [], untimed: data.studySpots.filter(spot => spot.access === "drop-in").map(spot => ({spot}))};
  const spots = [...available.matches, ...available.untimed].map(option => option.spot);
  if (duration) {
    const minutes = Number(duration[1]);
    if (minutes < 1) return {message: "Enter at least one minute."};
    if (!el("origin").value || !el("destination").value) return {message: "Choose your current building and your next class building first."};
    const now = demoNow ?? new Date();
    const roundedNow = new Date(now);
    if (roundedNow.getSeconds() || roundedNow.getMilliseconds()) roundedNow.setMinutes(roundedNow.getMinutes() + 1);
    roundedNow.setSeconds(0, 0);
    const end = future(roundedNow, minutes);
    if (!demoNow && end.toDateString() !== now.toDateString()) return {message: "The planner currently supports class starts later today."};
    el("start").value = timeInput(end);
    if (!search()) return {message: "Review the planner fields and try again."};
    const {matches} = recommend(data, activeSearch);
    return {message: matches.length
      ? "Updated your search. " + matches.map(({spot, minutes, estimated}) => spot.name + " gives you " + (estimated ? "about " : "") + minutes + " min to study.").join(" ")
      : "Updated your search. There are no timed matches for that window."};
  }
  if (/^(?:which|what|does|do|are there|any|show|find|is there|where|how|can)\b/.test(q) && /\b(outlets?|quiet)\b/.test(q)) {
    const amenity = /\boutlets?\b/.test(q) ? "outlets" : "quiet";
    const matching = spots.filter(spot => spot[amenity] === true).map(spot => spot.name);
    const unknown = spots.filter(spot => spot[amenity] == null).map(spot => spot.name);
    return {message: [matching.length ? "Listed with " + (amenity === "quiet" ? "a quiet rating" : "outlets") + " · " + matching.join(", ") + "." : "No matching spots have that amenity confirmed.", unknown.length ? "Unknown for " + unknown.join(", ") + "." : ""].filter(Boolean).join(" ")};
  }
  if (/^(?:(?:show(?: me)?|give me|view) )?(?:directions|campus map|map)(?: to .+)?$|^how (?:do|can) i get (?:there|to .+)$/.test(q)) {
    const target = q.split(" to ")[1];
    const spot = target ? spots.find(spot => (spot.name + " " + spot.building).toLowerCase().includes(target)) : spots[0];
    return {message: spot?.landmark ? spot.name + " is " + spot.landmark + ". Select your buildings on the campus map for walking directions." : "Directions are unavailable for that spot. You can check real buildings on Carleton’s campus map.", link: true};
  }
  if (/^(?:what|which|where|how|show|find|compare)\b/.test(q) && /\b(study spots?|study|walking times?|walks?)\b/.test(q)) {
    return {message: available.matches.length
      ? available.matches.map(({spot, minutes, leave, estimated}) => spot.name + " · " + (estimated ? "about " : "") + minutes + " min to study. Leave by " + localTime(leave) + ".").join("\n")
      : spots.length ? spots.map(spot => spot.name).join(", ") + ". Walking times for this search are unavailable." : "There are no study spots that match the current search."};
  }
  return {message: "I can help you find a study spot, compare walking times, check amenities, or get directions to a listed spot."};
}

function send(question) {
  question = question.trim();
  if (!question) return;
  const messages = el("messages");
  const response = reply(question);
  const bubble = node("div", response.message, "message");
  if (response.link) bubble.append(document.createElement("br"), mapLink());
  messages.append(node("p", question, "message user"), bubble);
  messages.scrollTop = messages.scrollHeight;
}
el("chat").addEventListener("submit", event => {
  event.preventDefault();
  send(el("question").value);
  el("question").value = "";
});
for (const button of document.querySelectorAll(".suggestions button")) {
  button.addEventListener("click", () => send(button.textContent));
}
el("toggle").addEventListener("click", () => {
  const body = el("assistant-body");
  body.hidden = !body.hidden;
  el("toggle").textContent = body.hidden ? "Show" : "Hide";
  el("toggle").setAttribute("aria-expanded", String(!body.hidden));
});
render();
