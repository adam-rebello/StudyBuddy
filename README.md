# StudyBuddy

**Less searching. More studying.**

StudyBuddy helps Carleton students find a place to study between classes and tells them when to leave so they make it to their next class on time.

🏆 **Winner, Campus Pet Peeve track** at [BYOB 2026: Build Yourself on Base44](https://byob2026projects.base44.app/projects/6b0a2e3ec98d097605036c5b), a one-night student hackathon for Carleton and uOttawa students held at uOttawa on November 27, 2026. The track asked teams to fix something that annoys them at their school.

**[Open the live app →](https://studybuddy-campus.vercel.app/)**

![StudyBuddy study spot finder in demo mode](docs/screenshots/demo-results.png)

## Features

- **Study spot finder.** Pick the building you're in, the building your next class is in, and when it starts. StudyBuddy ranks drop-in study spots by how much time you actually get to study, after both walks and a five-minute arrival buffer, and tells you when to leave.
- **Quiet and Outlets filters.** Narrow results to spots with a known quiet rating or power outlets.
- **Campus assistant.** Ask things like "Which spots have outlets?", "Show directions" or "What if I have 20 minutes?", and it updates your search.
- **Indoor map.** Browse schematic floor plans for the Canal, Nicol and Richcraft buildings, find designated study rooms, and report whether a room is available, busy or full.

## Screenshots

### Campus assistant

Asking "What if I have 20 minutes?" reruns the search with the shorter break. The library spot drops from 26 to 6 minutes of study time.

![Campus assistant answering a shorter-break question](docs/screenshots/assistant.png)

### Indoor map

Five floors across three buildings, with designated study rooms highlighted by simulated occupancy.

![Indoor map of Canal Building, Level 2](docs/screenshots/indoor-map.png)

## Try the demo

1. Click **Try a 40-minute demo**. The library result shows **26 minutes to study**.
2. Ask the campus assistant **"What if I have 20 minutes?"** The library result drops to **6 minutes**.
3. Open **Indoor map**, choose Canal Building, Level 3, and select room 3201. Save a simulated **Full** report to see the map update.

## Run locally

Open `dist/index.html` in your browser. There's no build step, no dependencies and no API keys.

## How it works

| Piece | Implementation |
| --- | --- |
| Website and finder | HTML, CSS and vanilla JavaScript. The finder subtracts both walks and a five-minute arrival buffer, then ranks eligible drop-in spots by time remaining. |
| Campus data | The team's starter JSON, stored as JavaScript data in [`dist/campus.js`](dist/campus.js). |
| Campus assistant | Browser-side JavaScript rules recognize supported questions and reuse the same finder logic. |
| Indoor map | SVG and JavaScript render five schematic floors across Canal, Nicol and Richcraft. |
| Hosting | Vercel hosts the live demo. |

## Team

Built by **Three Musketeers**:

- Adam Rebello ([@adam-rebello](https://github.com/adam-rebello))
- Shifat Ghazi ([@shifatghazi](https://github.com/shifatghazi))
- Siddig Ahmed ([@Siddigz](https://github.com/Siddigz))

## Data notes

- Regular searches use rough walking estimates for all 36 combinations of the six buildings and the library drop-in spot, based on building proximity on the [Carleton campus map](https://carleton.ca/campus-map/).
- The 40-minute demo uses simulated walks and includes one fictional study spot. The Quiet filter requires a known quiet rating.
- Indoor floor plans are simplified and not to scale. Occupancy, seat counts and amenities on the map are simulated, and reports reset on reload.
