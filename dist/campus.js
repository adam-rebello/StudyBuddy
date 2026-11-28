const campus = {
  campusMapUrl: "https://carleton.ca/campus-map/",
  buildings: ["Mackenzie Building", "Canal Building", "MacOdrum Library", "Paterson Hall", "Nideyinàn", "Nicol Building"],
  studySpots: [
    {name: "Library tunnel entrance study area", building: "MacOdrum Library", landmark: "Level 1, by the tunnel entrance", access: "drop-in", hours: "24/7", outlets: true, quiet: null},
    {name: "Canal 2103", building: "Canal Building", access: "booking required", outlets: null, quiet: null},
    {name: "Paterson 100A", building: "Paterson Hall", access: "booking required", outlets: null, quiet: null},
    {name: "Nideyinàn 374", building: "Nideyinàn", access: "booking required", outlets: null, quiet: null}
  ],
  walkingRoutes: []
};

// Planning estimates based on building proximity on the Carleton campus map.
const libraryWalkMinutes = {
  "Mackenzie Building": 4,
  "Canal Building": 5,
  "MacOdrum Library": 2,
  "Paterson Hall": 3,
  "Nideyinàn": 5,
  "Nicol Building": 6
};

const librarySpot = campus.studySpots[0];
const estimatedRoutes = Object.entries(libraryWalkMinutes).flatMap(([building, minutes]) => [
  {from: building, to: librarySpot.name, minutes, estimated: true},
  {from: librarySpot.name, to: building, minutes, estimated: true}
]);

const demoCampus = {
  studySpots: [
    librarySpot,
    {name: "Demo study nook", building: "Paterson Hall", access: "drop-in", outlets: true, quiet: true, fictional: true}
  ],
  walkingRoutes: [
    {from: "Mackenzie Building", to: "Library tunnel entrance study area", minutes: 4},
    {from: "Library tunnel entrance study area", to: "Canal Building", minutes: 5},
    {from: "Mackenzie Building", to: "Demo study nook", minutes: 10},
    {from: "Demo study nook", to: "Canal Building", minutes: 6}
  ]
};

function recommend(data, search) {
  const duration = Math.floor((search.end - search.now) / 60000);
  const routes = [...data.walkingRoutes, ...estimatedRoutes];
  const walk = (from, to) => routes.find(route => route.from === from && route.to === to);
  const options = data.studySpots
    .filter(spot => spot.access === "drop-in" && (!search.quiet || spot.quiet === true) && (!search.outlets || spot.outlets === true))
    .map(spot => {
      const inbound = walk(search.origin, spot.name);
      const outbound = walk(spot.name, search.destination);
      if (!inbound || !outbound) return {spot, minutes: null};
      return {
        spot,
        inbound: inbound.minutes,
        outbound: outbound.minutes,
        estimated: Boolean(inbound.estimated || outbound.estimated),
        minutes: duration - inbound.minutes - outbound.minutes - 5,
        leave: new Date(search.end.getTime() - (outbound.minutes + 5) * 60000)
      };
    });
  return {
    matches: options.filter(option => option.minutes > 0).sort((a, b) => b.minutes - a.minutes),
    untimed: options.filter(option => option.minutes === null)
  };
}
