// The studio's address as the client needs it at booking time. `profiles.location` is free text:
// some pros write a full address ("Sandy Salon & Spa 2108 University Dr S Fargo, ND 58103"),
// others only a city ("Fargo, ND").

/** A street number or a postcode: precise enough to be worth opening in a maps app. */
export function looksLikeStreetAddress(location: string | null | undefined): boolean {
  return !!location && /\d/.test(location);
}

/**
 * Link that opens the address in the phone's maps app (Google Maps' universal link: it opens the
 * app on Android and iPhone when installed, the website otherwise). Null for a bare city name.
 */
export function mapsUrl(location: string | null | undefined): string | null {
  const place = location?.trim();
  if (!place || !looksLikeStreetAddress(place)) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
