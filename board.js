const board = document.querySelector("#directions");
const template = document.querySelector("#direction-template");
const stopName = document.querySelector("#stop-name");
const status = document.querySelector("#board-status");
const clock = document.querySelector("#current-time");
const hamburgTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const updateAge = document.querySelector("#update-age");
const ageStep = 5_000;
let lastUpdatedAt = NaN;

function showCurrentTime() {
  const time = hamburgTime.format(new Date());
  clock.dateTime = time;
  clock.textContent = time;
}

function showUpdateAge() {
  updateAge.hidden = !Number.isFinite(lastUpdatedAt);
  if (updateAge.hidden) return;

  const steps = Math.floor(Math.max(0, Date.now() - lastUpdatedAt) / ageStep);
  updateAge.textContent = steps === 0 ? "Last update: just now" : `Last update: ${steps * 5}s ago`;
}

function renderBoard(data) {
  stopName.textContent = data.stop.name;
  const sections = data.directions.map(({ name, departures }) => {
    const section = template.content.cloneNode(true);
    section.querySelector("h2").textContent = name;
    section.querySelector("table").setAttribute("aria-label", name);
    const body = section.querySelector("tbody");

    for (const departure of departures) {
      const row = body.insertRow();
      const route = document.createElement("span");
      route.className = "route";
      const badge = document.createElement("span");
      badge.className = "line";
      badge.textContent = departure.line;
      route.append(badge, departure.destination);
      row.insertCell().append(route);

      const eta = row.insertCell();
      eta.className = "eta";
      if (departure.cancelled) {
        eta.textContent = "Cancelled";
      } else {
        eta.textContent = departure.minutesRemaining === 0 ? "Due" : `${departure.minutesRemaining} min`;
        const label = document.createElement("span");
        label.className = "departure-status";
        label.textContent = departure.realtime ? "Estimated" : "Scheduled";
        eta.append(label);
      }
    }

    if (departures.length === 0) {
      const cell = body.insertRow().insertCell();
      cell.colSpan = 2;
      cell.className = "empty";
      cell.textContent = "No upcoming departures";
    }
    return section;
  });
  board.replaceChildren(...sections);
  status.textContent = data.source === "mock" ? "Demo data" : "Geofox departures";
}

async function refreshBoard() {
  try {
    const response = await fetch("/api/departures", {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Departure request failed (${response.status})`);
    const data = await response.json();
    renderBoard(data);
    lastUpdatedAt = Date.parse(data.updatedAt);
    showUpdateAge();
  } catch {
    board.replaceChildren();
    status.textContent = "Departures are temporarily unavailable.";
  } finally {
    setTimeout(refreshBoard, 30_000);
  }
}

showCurrentTime();
setInterval(showCurrentTime, 1_000);
refreshBoard();
setInterval(showUpdateAge, ageStep);
