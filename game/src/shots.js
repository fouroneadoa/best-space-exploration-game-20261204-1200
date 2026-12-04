// PERIAPSIS — staged screenshot scenes. Each one plays the real rules forward
// from a fresh route for a fixed script, so the frame is what the game really
// looks like and the same seed always gives the same frame.
// Fly the route's scripted decisions to a leg, then pose the flight for a shot.
function pose(route, legIndex, poseFn) {
  route.scriptToLeg(legIndex);
  if (poseFn) poseFn(route);
  return route;
}

export function stageShot(name, route) {
  if (name === 'depart') {
    // First slingshot: burn at system 1, flame lit, +2.1 AU on screen.
    pose(route, 0, (r) => {
      r.burn();
      r.flight.flame = 1;
    });
    return { screen: 'cockpit', route };
  }
  if (name === 'chart') {
    // Mid-route star chart at system 12, scan-vs-land decision showing.
    pose(route, 11, null);
    return { screen: 'chart', route };
  }
  if (name === 'debrief') {
    // Full hard run to arrival: the receipt, ledger summing to 240 L.
    route.scriptToArrival();
    return { screen: 'debrief', route };
  }
  // Cover (default): final system, final burn decision open, storm 1 h out.
  pose(route, 23, null);
  return { screen: 'cockpit', route };
}
