/** Kyiv, Peremohy Ave 1 — OSM embed, no API key. */
export const CONTACT_MAP = {
  lat: 50.4566,
  lon: 30.4456,
  bbox: "30.4256,50.4466,30.4656,50.4666",
} as const;

export function contactMapEmbedSrc() {
  const { lat, lon, bbox } = CONTACT_MAP;
  const params = new URLSearchParams({
    bbox,
    layer: "mapnik",
    marker: `${lat},${lon}`,
  });
  return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
}

export function contactMapOpenUrl() {
  const { lat, lon } = CONTACT_MAP;
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
}
