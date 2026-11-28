# StudyBuddy
Less Searching. More Studying. Base 44 Hackathon

StudyBuddy helps Carleton students find a place to study between classes and decide when to leave.

[Open the live app](https://free-until-class-carleton.fancygrove31.chatgpt.site)

## Run locally

Open `dist/index.html` in your browser. The app runs from the supplied files with no build step, dependencies, or API keys.

## Try the demo

1. Click **Try a 40-minute demo**. The library result shows **26 minutes to study**.
2. Ask the Campus Assistant **“What if I have 20 minutes?”** The library result drops to **6 minutes**.
3. Open **Indoor map**, choose Canal Building, Level 3, and select room 3201. Save a simulated **Full** report to see the map update.

## Tech stack

| Piece | Implementation |
| --- | --- |
| Website and finder | HTML, CSS, and vanilla JavaScript. The finder subtracts both walks and a five-minute arrival buffer, then ranks eligible drop-in spots by time remaining. |
| Campus data | The team's starter JSON is stored as JavaScript data in [`dist/campus.js`](dist/campus.js). |
| Campus Assistant | Browser-based JavaScript rules recognize supported questions and reuse the same finder logic. |
| Indoor map | SVG and JavaScript render five schematic floors across Canal, Nicol, and Richcraft. |
| Hosting and source | OpenAI Sites hosts the public app. GitHub stores the source. |

## Data notes

- Regular searches use rough walking estimates for all 36 combinations of the six buildings and the library drop-in spot. Estimates are based on building proximity. [Carleton campus map](https://carleton.ca/campus-map/)
- The 40-minute demo uses simulated walks and includes one fictional study spot. The Quiet filter requires a known quiet rating.
- Indoor floor plans are simplified and not to scale. Occupancy, seat counts, and amenities on the map are simulated. Reports reset on reload.
