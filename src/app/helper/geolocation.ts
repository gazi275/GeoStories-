/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
};

/**
 * Convert degrees to radians
 */
const toRad = (degrees: number): number => {
  return (degrees * Math.PI) / 180;
};

/**
 * Calculate distance in miles
 */
export const calculateDistanceInMiles = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const distanceInKm = calculateDistance(lat1, lon1, lat2, lon2);
  return distanceInKm * 0.621371; // Convert km to miles
};

/**
 * Format distance for display
 */
export const formatDistance = (distanceInKm: number): string => {
  if (distanceInKm < 1) {
    return `${Math.round(distanceInKm * 1000)} meters away`;
  } else if (distanceInKm < 100) {
    return `${distanceInKm.toFixed(1)} km away`;
  } else {
    return `${Math.round(distanceInKm)} km away`;
  }
};

/**
 * Format distance in miles for display
 */
export const formatDistanceInMiles = (distanceInMiles: number): string => {
  if (distanceInMiles < 0.1) {
    return `${Math.round(distanceInMiles * 5280)} feet away`;
  } else {
    return `${distanceInMiles.toFixed(1)} miles away`;
  }
};

/**
 * Get coordinates from a place name (Bangladesh cities)
 * This is a simple implementation with common Bangladeshi cities
 * For production, integrate with Google Maps Geocoding API or similar service
 */
export const getCoordinatesFromPlace = (
  placeName: string
): { latitude: number; longitude: number } | null => {
  const places: { [key: string]: { latitude: number; longitude: number } } = {
    // Major cities
    dhaka: { latitude: 23.8103, longitude: 90.4125 },
    chittagong: { latitude: 22.3569, longitude: 91.7832 },
    sylhet: { latitude: 24.8949, longitude: 91.8687 },
    rajshahi: { latitude: 24.3745, longitude: 88.6042 },
    khulna: { latitude: 22.8456, longitude: 89.5403 },
    barisal: { latitude: 22.7010, longitude: 90.3535 },
    rangpur: { latitude: 25.7439, longitude: 89.2752 },
    mymensingh: { latitude: 24.7471, longitude: 90.4203 },
    
    // Dhaka areas
    "dhanmondi": { latitude: 23.7465, longitude: 90.3765 },
    "gulshan": { latitude: 23.7925, longitude: 90.4078 },
    "banani": { latitude: 23.7937, longitude: 90.4066 },
    "uttara": { latitude: 23.8759, longitude: 90.3795 },
    "mirpur": { latitude: 23.8223, longitude: 90.3654 },
    "mohakhali": { latitude: 23.7808, longitude: 90.4069 },
    "motijheel": { latitude: 23.7330, longitude: 90.4172 },
    "old dhaka": { latitude: 23.7104, longitude: 90.4074 },
    
    // Other major areas
    "cox's bazar": { latitude: 21.4272, longitude: 92.0058 },
    "bandarban": { latitude: 22.1953, longitude: 92.2183 },
    "kuakata": { latitude: 21.8175, longitude: 90.1251 },
    "sundarbans": { latitude: 21.9497, longitude: 89.1833 },
  };

  const normalizedPlace = placeName.toLowerCase().trim();
  return places[normalizedPlace] || null;
};

/**
 * Search for stories within a radius from a place
 */
export const isWithinRadius = (
  centerLat: number,
  centerLon: number,
  pointLat: number,
  pointLon: number,
  radiusKm: number
): boolean => {
  const distance = calculateDistance(centerLat, centerLon, pointLat, pointLon);
  return distance <= radiusKm;
};
