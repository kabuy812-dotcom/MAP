// 🗺️ Map
const map = L.map('map').setView([47.9187, 106.9177], 13);

// 🌍 Tile
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap'
}).addTo(map);

// ✏️ Drawn layer
const drawnItems = new L.FeatureGroup();
map.addLayer(drawnItems);

// ✏️ Draw tools (Polyline л зурна)
const drawControl = new L.Control.Draw({
  draw: {
    polyline: true,
    polygon: false,
    rectangle: true,
    marker: true,
    circle: false
  },
  edit: {
    featureGroup: drawnItems,
    remove: true
  }
});
map.addControl(drawControl);

// 💾 Save
function saveToLocal() {
  const data = drawnItems.toGeoJSON();
  localStorage.setItem('mapData', JSON.stringify(data));
}

// 🔄 Load
function loadFromLocal() {
  const data = localStorage.getItem('mapData');
  if (!data) return;

  const geojson = JSON.parse(data);

  L.geoJSON(geojson, {
    onEachFeature: function (feature, layer) {
      if (feature.properties && feature.properties.note) {
        layer.bindPopup(feature.properties.note);
      }
      drawnItems.addLayer(layer);
    }
  });
}
loadFromLocal();

// ➕ Draw event
map.on(L.Draw.Event.CREATED, function (e) {
  const layer = e.layer;

  // 📍 Marker
  if (e.layerType === 'marker') {
    const note = prompt('Pin note бич:');
    if (note) {
      layer.bindPopup(note);
      layer.feature = {
        type: 'Feature',
        properties: { note }
      };
    }
    drawnItems.addLayer(layer);
    saveToLocal();
    return;
  }

  // ➖ Polyline → Polygon
  if (e.layerType === 'polyline') {
    const latlngs = layer.getLatLngs();

    if (latlngs.length >= 3) {
      const first = latlngs[0];
      const last = latlngs[latlngs.length - 1];

      const distance = map.distance(first, last);

      // 👉 20м дотор бол хаагдсан гэж үзнэ
      if (distance < 20) {
        const polygon = L.polygon(latlngs, {
          color: 'blue',
          fillOpacity: 0.3
        });

        drawnItems.addLayer(polygon);
        saveToLocal();
        return;
      }
    }
  }

  // 🔲 Rectangle
  drawnItems.addLayer(layer);
  saveToLocal();
});

// ✏️ Edit / delete
map.on('draw:edited', saveToLocal);
map.on('draw:deleted', saveToLocal);

// 🗑️ Clear all
function clearAll() {
  if (confirm('Бүгдийг устгах уу?')) {
    drawnItems.clearLayers();
    localStorage.removeItem('mapData');
  }
}
