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

const demoCampus = {
  studySpots: [
    campus.studySpots[0],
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
  const walk = (from, to) => data.walkingRoutes.find(route => route.from === from && route.to === to)?.minutes;
  const options = data.studySpots
    .filter(spot => spot.access === "drop-in" && (!search.quiet || spot.quiet === true) && (!search.outlets || spot.outlets === true))
    .map(spot => {
      const inbound = walk(search.origin, spot.name);
      const outbound = walk(spot.name, search.destination);
      if (inbound == null || outbound == null) return {spot, minutes: null};
      return {
        spot, inbound, outbound,
        minutes: duration - inbound - outbound - 5,
        leave: new Date(search.end.getTime() - (outbound + 5) * 60000)
      };
    });
  return {
    matches: options.filter(option => option.minutes > 0).sort((a, b) => b.minutes - a.minutes),
    untimed: options.filter(option => option.minutes === null)
  };
}
