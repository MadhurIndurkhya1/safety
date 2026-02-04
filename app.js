// Initialize map
const map = L.map("map").setView([22.7196, 75.8577], 13);

// OpenStreetMap tiles
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors"
}).addTo(map);

// Crime zones (approx data)
const crimeZones = [
  { lat: 22.7310, lng: 75.8810, radius: 500, risk: 9 },
  { lat: 22.7250, lng: 75.8900, radius: 500, risk: 8 },
  { lat: 22.7300, lng: 75.8900, radius: 500, risk: 7 },
  { lat: 22.7163, lng: 75.8540, radius: 500, risk: 6 },
  { lat: 22.7350, lng: 75.8850, radius: 500, risk: 7 }
];

// Draw crime circles
crimeZones.forEach(z => {
  L.circle([z.lat, z.lng], {
    radius: z.radius,
    color: "red",
    fillOpacity: 0.25
  }).addTo(map);
});

let routeLayer = null;

// Button click
document.getElementById("findBtn").onclick = async () => {
  const start = document.getElementById("start").value.split(",");
  const end = document.getElementById("end").value.split(",");

  if (start.length !== 2 || end.length !== 2) {
    alert("Enter coordinates as lat,lng");
    return;
  }

  const sLat = parseFloat(start[0]);
  const sLng = parseFloat(start[1]);
  const eLat = parseFloat(end[0]);
  const eLng = parseFloat(end[1]);

  // OSRM routing (FREE)
  const url = `https://router.project-osrm.org/route/v1/foot/${sLng},${sLat};${eLng},${eLat}?overview=full&geometries=geojson`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.routes) {
    alert("Route not found");
    return;
  }

  const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);

  if (routeLayer) map.removeLayer(routeLayer);

  routeLayer = L.polyline(coords, {
    color: "green",
    weight: 5
  }).addTo(map);

  const score = calculateSafety(coords);
  document.getElementById("score").innerText = `Safety Score: ${score}/10`;
};

// Safety calculation
function calculateSafety(points) {
  let risk = 0;

  points.forEach(p => {
    crimeZones.forEach(z => {
      const d = map.distance(p, [z.lat, z.lng]);
      if (d < z.radius) risk += z.risk;
    });
  });

  return Math.max(1, 10 - Math.floor(risk / 50));
}
