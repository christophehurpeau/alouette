// Dev tool: finds the lightness tables of src/theme-generator/markColors.ts, to
// run again when an angle, the chroma of the marks or a neutral one changes.
//
//   node scripts/search-mark-lightness.ts light
//   node scripts/search-mark-lightness.ts dark
//
// For a brand every 15 degrees it lists the valid sets of four lightnesses, then
// walks the color wheel once by dynamic programming, along the path that moves
// the least and stays valid in between. Takes a few minutes. The colors are
// computed here and not with colorjs: there are millions of them.

type Triple = [number, number, number];
type Mode = "dark" | "light";

/** Brand, near, far, opposed: the angles of brandRelations.ts. */
const angles = [0, 55, -100, 180];
const markChroma = 0.17;
const hueStep = 15;
const rowCount = 360 / hueStep;

interface Search {
  /** Luminance of the mark of `neutral`, and limit of the others at 3:1. */
  neutralLuminance: number;
  hasContrast: (luminance: number) => boolean;
  /** In hundredths. */
  lightnesses: number[];
  middle: number;
  minBlindDistance: number;
  maxMove: number;
}

// 3.07 rather than 3: what rounding and a tinted grayscale take.
const searches: Record<Mode, Search> = {
  light: {
    neutralLuminance: 0.4072,
    hasContrast: (luminance) => 0.905 / (luminance + 0.05) >= 3.07,
    lightnesses: [44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64],
    middle: 56,
    minBlindDistance: 6.1,
    maxMove: 8,
  },
  dark: {
    neutralLuminance: 0.0976,
    hasContrast: (luminance) => (luminance + 0.05) / 0.0831 >= 3.07,
    lightnesses: [57, 59, 61, 63, 65, 67, 69, 71, 73, 75],
    middle: 66,
    minBlindDistance: 6.3,
    maxMove: 6,
  },
};

const mode: Mode = process.argv[2] === "dark" ? "dark" : "light";
const search = searches[mode];

// Machado, Oliveira and Fernandes (2009), as in colorVision.ts.
const protanopia: Triple[] = [
  [0.152_286, 1.052_583, -0.204_868],
  [0.114_503, 0.786_281, 0.099_216],
  [-0.003_882, -0.048_116, 1.051_998],
];
const deuteranopia: Triple[] = [
  [0.367_322, 0.860_646, -0.227_968],
  [0.280_085, 0.672_501, 0.047_413],
  [-0.011_82, 0.042_94, 0.968_881],
];

const multiply = (matrix: Triple[], [x, y, z]: Triple): Triple =>
  matrix.map((row) => row[0] * x + row[1] * y + row[2] * z) as Triple;

const toLinear = (lightness: number, chroma: number, hue: number): Triple => {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const cones: Triple = [
    (lightness + 0.396_337_777_4 * a + 0.215_803_757_3 * b) ** 3,
    (lightness - 0.105_561_345_8 * a - 0.063_854_172_8 * b) ** 3,
    (lightness - 0.089_484_177_5 * a - 1.291_485_548 * b) ** 3,
  ];
  return multiply(
    [
      [4.076_741_662_1, -3.307_711_591_3, 0.230_969_929_2],
      [-1.268_438_004_6, 2.609_757_401_1, -0.341_319_396_5],
      [-0.004_196_086_3, -0.703_418_614_7, 1.707_614_701],
    ],
    cones,
  );
};

const toLab = (linear: Triple): Triple => {
  const cones = multiply(
    [
      [0.412_221_470_8, 0.536_332_536_3, 0.051_445_992_9],
      [0.211_903_498_2, 0.680_699_545_1, 0.107_396_956_6],
      [0.088_302_461_9, 0.281_718_837_6, 0.629_978_700_5],
    ],
    linear,
  ).map((cone) => Math.cbrt(cone)) as Triple;
  return multiply(
    [
      [0.210_454_255_3, 0.793_617_785, -0.004_072_046_8],
      [1.977_998_495_1, -2.428_592_205, 0.450_593_709_9],
      [0.025_904_037_1, 0.782_771_766_2, -0.808_675_766],
    ],
    cones,
  );
};

interface Mark {
  isVisible: boolean;
  normal: Triple;
  blind: Triple[];
}

const clamp = (linear: Triple): Triple =>
  linear.map((channel) => Math.min(1, Math.max(0, channel))) as Triple;

const toMark = (color: Triple, isNeutral = false): Mark => {
  const linear = clamp(color);
  const luminance =
    0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  return {
    isVisible: isNeutral || search.hasContrast(luminance),
    normal: toLab(linear),
    blind: [protanopia, deuteranopia].map((vision) =>
      toLab(clamp(multiply(vision, linear))),
    ),
  };
};

const isInGamut = (linear: Triple): boolean =>
  linear.every((channel) => channel >= -0.0001 && channel <= 1.0001);

const marks = new Map<number, Mark>();
/** To the degree and to the hundredth of lightness. */
const getMark = (lightness: number, anyHue: number): Mark => {
  const hue = ((Math.round(anyHue) % 360) + 360) % 360;
  const key = lightness * 1000 + hue;
  const known = marks.get(key);
  if (known) return known;
  let low = 0;
  let high = 0.4;
  for (let index = 0; index < 16; index++) {
    const middle = (low + high) / 2;
    if (isInGamut(toLinear(lightness / 100, middle, hue))) low = middle;
    else high = middle;
  }
  const mark = toMark(
    toLinear(lightness / 100, Math.min(markChroma, low * 0.97), hue),
  );
  marks.set(key, mark);
  return mark;
};

const neutral = toMark(
  [search.neutralLuminance, search.neutralLuminance, search.neutralLuminance],
  true,
);

const distance = (first: Triple, second: Triple): number =>
  100 *
  Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);

const separations = new Map<Mark, Map<Mark, number>>();
/** For a color-blind reader; 0 when the two look alike in normal vision. */
const getSeparation = (first: Mark, second: Mark): number => {
  const known = separations.get(first) ?? new Map<Mark, number>();
  separations.set(first, known);
  let separation = known.get(second);
  if (separation === undefined) {
    separation =
      distance(first.normal, second.normal) < 15
        ? 0
        : Math.min(
            ...first.blind.map((seen, index) =>
              distance(seen, second.blind[index]!),
            ),
          );
    known.set(second, separation);
  }
  return separation;
};

/** The lowest separation of a set, 0 when it is not valid. */
const evaluate = (lightnesses: number[], brandHue: number): number => {
  const set = [neutral];
  let lowest = Infinity;
  for (const [index, lightness] of lightnesses.entries()) {
    const mark = getMark(Math.round(lightness), brandHue + angles[index]!);
    if (!mark.isVisible) return 0;
    for (const other of set) {
      lowest = Math.min(lowest, getSeparation(mark, other));
      if (lowest < search.minBlindDistance) return 0;
    }
    set.push(mark);
  }
  return lowest;
};

/** 8 is wanted for a color-blind reader, and paid for under it. */
const getBlindCost = (separation: number): number =>
  Math.max(0, 8 - separation) * 6;

interface Row {
  lightnesses: number[];
  cost: number;
}

const { lightnesses: choices } = search;
const rowsByBrand = Array.from({ length: rowCount }, (_, index): Row[] =>
  choices.flatMap((brand) =>
    choices.flatMap((near) =>
      choices.flatMap((far) =>
        choices.flatMap((opposed): Row[] => {
          const lightnesses = [brand, near, far, opposed];
          const separation = evaluate(lightnesses, index * hueStep);
          if (separation === 0) return [];
          const spread = Math.max(...lightnesses) - Math.min(...lightnesses);
          const offCenter = lightnesses.reduce(
            (sum, lightness) => sum + Math.abs(lightness - search.middle),
            0,
          );
          return [
            {
              lightnesses,
              cost: getBlindCost(separation) + 0.06 * offCenter + 0.15 * spread,
            },
          ];
        }),
      ),
    ),
  ),
);

const getMoveCost = (from: Row, to: Row, brandIndex: number): number => {
  let cost = 0;
  for (const [index, lightness] of from.lightnesses.entries()) {
    const move = Math.abs(lightness - to.lightnesses[index]!);
    if (move > search.maxMove) return Infinity;
    cost += move * move * 0.12;
  }
  for (let hue = 1; hue < hueStep; hue += 2) {
    const separation = evaluate(
      from.lightnesses.map(
        (lightness, index) =>
          lightness + ((to.lightnesses[index]! - lightness) * hue) / hueStep,
      ),
      brandIndex * hueStep + hue,
    );
    if (separation === 0) return Infinity;
    cost += getBlindCost(separation);
  }
  return cost;
};

// The wheel is closed: it is opened where there are the fewest sets, and the
// walk comes back to the one it left from.
const fewest = Math.min(...rowsByBrand.map((rows) => rows.length));
const start = rowsByBrand.findIndex((rows) => rows.length === fewest);
const departures = rowsByBrand[start]!.toSorted(
  (first, second) => first.cost - second.cost,
).slice(0, 6);

interface Walk {
  row: Row;
  cost: number;
  path: Row[];
}

/** The cheapest way to a row, `walks` being sorted by cost. */
const extend = (walks: Walk[], row: Row, brandIndex: number): Walk[] => {
  let cost = Infinity;
  let path: Row[] = [];
  for (const origin of walks) {
    if (origin.cost >= cost) break;
    const total = origin.cost + getMoveCost(origin.row, row, brandIndex);
    if (total < cost) {
      cost = total;
      path = [...origin.path, origin.row];
    }
  }
  return cost === Infinity ? [] : [{ row, cost: cost + row.cost, path }];
};

const walkFrom = (departure: Row): Walk | undefined => {
  let walks: Walk[] = [{ row: departure, cost: 0, path: [] }];
  for (let step = 1; step <= rowCount; step++) {
    const reached =
      step === rowCount ? [departure] : rowsByBrand[(start + step) % rowCount]!;
    const sorted = walks.toSorted((first, second) => first.cost - second.cost);
    const from = (start + step - 1) % rowCount;
    walks = reached.flatMap((row) => extend(sorted, row, from));
  }
  return walks[0];
};

const [best] = departures
  .flatMap((departure) => walkFrom(departure) ?? [])
  .toSorted((first, second) => first.cost - second.cost);

if (!best) {
  throw new Error(
    `No path in ${mode}: lower minBlindDistance or raise maxMove`,
  );
}
for (let index = 0; index < rowCount; index++) {
  const row = best.path[(index - start + rowCount) % rowCount]!;
  console.log(
    `[${row.lightnesses.map((lightness) => lightness / 100).join(", ")}], // ${index * hueStep}`,
  );
}
