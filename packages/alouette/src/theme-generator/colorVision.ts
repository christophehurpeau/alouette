import Color from "colorjs.io";

type Rgb = [number, number, number];

// Machado, Oliveira and Fernandes (2009), severity 1, applied to linear sRGB.
const redGreenVisions: [Rgb, Rgb, Rgb][] = [
  // protanopia
  [
    [0.152_286, 1.052_583, -0.204_868],
    [0.114_503, 0.786_281, 0.099_216],
    [-0.003_882, -0.048_116, 1.051_998],
  ],
  // deuteranopia
  [
    [0.367_322, 0.860_646, -0.227_968],
    [0.280_085, 0.672_501, 0.047_413],
    [-0.011_82, 0.042_94, 0.968_881],
  ],
];

const clamp = (channel: number): number => Math.min(1, Math.max(0, channel));

const seeWith = (hex: string, vision: [Rgb, Rgb, Rgb]): Color => {
  const linear = new Color(hex).to("srgb-linear").coords as Rgb;
  return new Color(
    "srgb-linear",
    vision.map((row) =>
      clamp(row[0] * linear[0] + row[1] * linear[1] + row[2] * linear[2]),
    ) as Rgb,
  );
};

/** Distance in OKLab, times 100. Under 15, two fills side by side are hard to tell apart. */
export const getColorDistance = (first: string, second: string): number =>
  new Color(first).deltaE(new Color(second), "OK") * 100;

/**
 * The same as seen with protanopia or deuteranopia, the lower of the two. 8 is
 * wanted; between 6 and 8, two fills need a name beside each.
 */
export const getRedGreenBlindDistance = (
  first: string,
  second: string,
): number =>
  Math.min(
    ...redGreenVisions.map(
      (vision) =>
        seeWith(first, vision).deltaE(seeWith(second, vision), "OK") * 100,
    ),
  );

export const minDistance = 15;
export const minRedGreenBlindDistance = 6;

/** Whether two marks can be used side by side. */
export const areApart = (first: string, second: string): boolean =>
  // To the unit: rounding a color to hex takes a few hundredths.
  Math.round(getColorDistance(first, second)) >= minDistance &&
  getRedGreenBlindDistance(first, second) >= minRedGreenBlindDistance;
