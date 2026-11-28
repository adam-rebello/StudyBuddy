const el = id => document.getElementById(id);
const building = el("building");
const floorSelect = el("floor");
const plan = el("plan");
const occupancy = {...demoOccupancy};
const buildings = {cb: "Canal Building", ni: "Nicol Building", rb: "Richcraft Hall"};
const colors = {
  available: ["#d1fae5", "#16936a", "#065f46", "Available"],
  busy: ["#fef3c7", "#c78915", "#854d0e", "Busy"],
  full: ["#fee2e2", "#dc4545", "#991b1b", "Full"],
  unknown: ["#e7ebf0", "#a2aebb", "#44556a", "Unknown"]
};
let floor;
let selected;
let zoom = 1;
let offset = {x: 0, y: 0};
let drag;

function html(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function svg(tag, attrs, text = "") {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.textContent = text;
  return node;
}

function status(room) {
  return room.designatedStudy ? occupancy[room.id]?.status ?? "unknown" : "unknown";
}

function label(text, [x, y], fill, size) {
  return svg("text", {x, y, fill, "font-size": size, "text-anchor": "middle", "dominant-baseline": "central", "pointer-events": "none"}, text);
}

function updateView() {
  const [x, y, width, height] = floor.viewBox;
  const maxX = width * (1 - 1 / zoom) / 2;
  const maxY = height * (1 - 1 / zoom) / 2;
  offset.x = Math.max(-maxX, Math.min(maxX, offset.x));
  offset.y = Math.max(-maxY, Math.min(maxY, offset.y));
  plan.setAttribute("viewBox", [x + maxX + offset.x, y + maxY + offset.y, width / zoom, height / zoom].join(" "));
  plan.classList.toggle("zoomed", zoom > 1);
  el("scale").textContent = Math.round(zoom * 100) + "%";
  el("zoom-out").disabled = zoom === 1;
  el("zoom-in").disabled = zoom === 4;
}

function updateSelection() {
  for (const target of document.querySelectorAll("[data-room]")) {
    target.setAttribute("aria-pressed", String(selected?.id === target.dataset.room));
  }
  const title = html("h2", selected ? buildings[floor.buildingId] + " · " + selected.number : "Room details");
  title.id = "room-title";
  const detail = el("room-detail");
  detail.replaceChildren(title);
  el("report").hidden = !selected?.designatedStudy;
  if (!selected) {
    detail.append(html("p", "Choose a floor with designated study rooms to see room details."));
    return;
  }
  detail.append(html("p", selected.accessNote));
  if (!selected.designatedStudy) return;
  const data = occupancy[selected.id];
  const state = status(selected);
  const badge = html("span", colors[state][3] + " · demo");
  badge.className = "chip " + state;
  const badgeLine = html("p", "");
  badgeLine.append(badge);
  detail.append(badgeLine);
  if (data?.availableSeats != null) detail.append(html("p", data.availableSeats + " simulated seats open"));
  if (data?.noiseLevel && data.noiseLevel !== "unknown") detail.append(html("p", "Simulated noise · " + data.noiseLevel));
  if (data?.amenities?.length) detail.append(html("p", data.amenities.join(", ")));
  el("reported-status").value = state === "unknown" ? "available" : state;
}

function choose(room) {
  selected = room;
  updateSelection();
}

function draw() {
  plan.replaceChildren(svg("path", {d: floor.outline, fill: "#fff", stroke: "#64748b", "stroke-width": 2.4, "stroke-linejoin": "round"}));
  for (const item of floor.decorations) {
    plan.append(svg("path", {d: item.path, fill: "#f1f5f9", stroke: "#a2aebb", "stroke-dasharray": "3 2"}), label(item.text, item.label, "#526174", 8));
  }
  const list = el("room-list");
  list.replaceChildren();
  for (const room of floor.rooms) {
    const [fill, stroke, color, name] = colors[status(room)];
    const group = svg("g", room.designatedStudy ? {
      class: "room-hit", role: "button", tabindex: 0, "data-room": room.id,
      "aria-label": room.number + ", simulated occupancy " + name
    } : {});
    group.append(svg("path", {d: room.path, class: "room-path", fill, stroke}), label(room.number, room.label, color, room.number.length > 4 ? 6.4 : 8.6));
    plan.append(group);
    if (!room.designatedStudy) continue;
    group.addEventListener("click", () => { if (!drag?.moved) choose(room); });
    group.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      choose(room);
    });
    const button = html("button", room.number);
    button.type = "button";
    button.className = status(room);
    button.dataset.room = room.id;
    button.addEventListener("click", () => choose(room));
    list.append(button);
  }
  if (!list.children.length) list.append(html("p", "No designated study rooms are listed on this floor."));
  for (const feature of floor.features) plan.append(label(feature.text, [feature.x, feature.y], "#526174", 8.5));
  updateSelection();
}

function loadFloor() {
  floor = floorplans.find(item => item.id === floorSelect.value);
  selected = floor.rooms.find(room => room.designatedStudy);
  zoom = 1;
  offset = {x: 0, y: 0};
  draw();
  updateView();
}

function loadBuilding() {
  const floors = floorplans.filter(item => item.buildingId === building.value).sort((a, b) => a.level - b.level);
  floorSelect.replaceChildren(...floors.map(item => new Option("Level " + item.level, item.id)));
  loadFloor();
}

for (const [id, name] of Object.entries(buildings)) building.add(new Option(name, id));
building.addEventListener("change", loadBuilding);
floorSelect.addEventListener("change", loadFloor);
el("zoom-in").addEventListener("click", () => { zoom = Math.min(4, zoom + .5); updateView(); });
el("zoom-out").addEventListener("click", () => { zoom = Math.max(1, zoom - .5); updateView(); });
el("reset-view").addEventListener("click", () => { zoom = 1; updateView(); });
plan.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  const matrix = plan.getScreenCTM();
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY, start: {...offset}, scale: matrix?.a || 1, moved: false};
});
plan.addEventListener("pointermove", event => {
  if (!drag || drag.id !== event.pointerId || !event.buttons || zoom === 1) return;
  const x = event.clientX - drag.x;
  const y = event.clientY - drag.y;
  if (!drag.moved) {
    if (Math.hypot(x, y) < 5) return;
    drag.moved = true;
    plan.setPointerCapture(event.pointerId);
    plan.classList.add("dragging");
  }
  offset = {x: drag.start.x - x / drag.scale, y: drag.start.y - y / drag.scale};
  updateView();
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  plan.addEventListener(type, () => plan.classList.remove("dragging"));
}
el("report").addEventListener("submit", event => {
  event.preventDefault();
  if (!selected?.designatedStudy) return;
  const value = el("reported-status").value;
  occupancy[selected.id] = {...occupancy[selected.id], status: value, availableSeats: value === "full" ? 0 : null, source: "local-demo"};
  draw();
});

loadBuilding();
