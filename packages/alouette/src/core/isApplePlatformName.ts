/** Reads a `navigator.platform`: `MacIntel` (iPadOS too), `iPhone`, `iPad`, `iPod`. */
export function isApplePlatformName(platformName: string): boolean {
  return /^(?:mac|iphone|ipad|ipod)/i.test(platformName);
}
