/**
 * Planetary data model. Scene units are artistic: sizes and distances are
 * compressed so every body fits on screen, but the *ratios* between orbital
 * and rotation periods are real, so relative motion is physically faithful.
 */
/**
 * Lightweight satellite shown orbiting a planet when it is focused.
 * Real moons with real periods, but no info panel of their own.
 */
export interface MinorMoonData {
  name: string;
  /** Scene-unit radius */
  radius: number;
  /** Scene-unit orbit radius around the parent planet */
  orbitRadius: number;
  /** Real orbital period in Earth days (negative = retrograde, e.g. Triton) */
  orbitalPeriodDays: number;
  color: string;
}

export interface BodyData {
  id: string;
  name: string;
  type: "star" | "planet" | "moon";
  /** Scene-unit radius of the rendered sphere */
  radius: number;
  /** Scene-unit orbit radius (0 for the Sun; relative to parent for moons) */
  orbitRadius: number;
  /** Real orbital period in Earth days */
  orbitalPeriodDays: number;
  /** Real rotation period in hours (negative = retrograde) */
  rotationPeriodHours: number;
  axialTiltDeg: number;
  /** Starting angle so planets don't begin in a straight line */
  orbitPhase: number;
  /** Color stops used to procedurally generate the surface texture */
  colors: string[];
  /** Real-world stats for the info panel */
  diameterKm: number;
  distanceFromSunKm: number;
  moons: number;
  surfaceTemp: string;
  facts: string[];
  /** Short narration used by the guided tour */
  description: string;
  hasRings?: boolean;
  hasClouds?: boolean;
  hasCraters?: boolean;
  atmosphereColor?: string;
  parentId?: string;
  /** Major moons revealed when the planet is focused */
  minorMoons?: MinorMoonData[];
  /**
   * Real imagery (NASA-derived, bundled in /public/textures). When present
   * these override the procedural texture; `night` is an emissive city-lights
   * map, `clouds` replaces the procedural cloud layer.
   */
  maps?: {
    day: string;
    night?: string;
    normal?: string;
    clouds?: string;
  };
}

export const SUN: BodyData = {
  id: "sun",
  name: "Sun",
  type: "star",
  radius: 6,
  orbitRadius: 0,
  orbitalPeriodDays: 1,
  rotationPeriodHours: 609.12,
  axialTiltDeg: 7.25,
  orbitPhase: 0,
  colors: ["#fff7d6", "#ffd166", "#ff8c42"],
  diameterKm: 1392700,
  distanceFromSunKm: 0,
  moons: 0,
  surfaceTemp: "5,500 °C (surface) / 15M °C (core)",
  facts: [
    "The Sun contains 99.86% of all mass in the solar system.",
    "Light from the Sun takes about 8 minutes 20 seconds to reach Earth.",
    "Every second the Sun fuses ~600 million tonnes of hydrogen into helium.",
  ],
  description:
    "Our star — a 4.6-billion-year-old ball of plasma whose gravity holds the entire solar system together.",
};

export const PLANETS: BodyData[] = [
  {
    id: "mercury",
    name: "Mercury",
    type: "planet",
    radius: 0.38,
    orbitRadius: 12,
    orbitalPeriodDays: 87.97,
    rotationPeriodHours: 1407.6,
    axialTiltDeg: 0.03,
    orbitPhase: 0.8,
    colors: ["#9c9488", "#7a7268", "#5c554d"],
    maps: { day: "/textures/2k_mercury.jpg" },
    diameterKm: 4879,
    distanceFromSunKm: 57_900_000,
    moons: 0,
    surfaceTemp: "-173 °C to 427 °C",
    facts: [
      "A year on Mercury (88 days) is shorter than its day (176 Earth days sun-to-sun).",
      "Mercury has the most extreme temperature swings of any planet.",
      "Despite being closest to the Sun, it is not the hottest planet — Venus is.",
    ],
    description:
      "The smallest planet and the closest to the Sun, a cratered world of scorching days and freezing nights.",
    hasCraters: true,
  },
  {
    id: "venus",
    name: "Venus",
    type: "planet",
    radius: 0.95,
    orbitRadius: 16,
    orbitalPeriodDays: 224.7,
    rotationPeriodHours: -5832.5,
    axialTiltDeg: 177.4,
    orbitPhase: 2.1,
    colors: ["#f5deb3", "#e8c170", "#c98f3d"],
    maps: { day: "/textures/2k_venus_atmosphere.jpg" },
    diameterKm: 12104,
    distanceFromSunKm: 108_200_000,
    moons: 0,
    surfaceTemp: "464 °C (hottest planet)",
    facts: [
      "Venus rotates backwards — the Sun rises in the west.",
      "Its day (243 Earth days) is longer than its year (225 Earth days).",
      "Crushing surface pressure: 92× Earth's, like being 900 m underwater.",
    ],
    description:
      "Earth's toxic twin — a runaway greenhouse world wrapped in clouds of sulphuric acid.",
    atmosphereColor: "#e8c170",
  },
  {
    id: "earth",
    name: "Earth",
    type: "planet",
    radius: 1,
    orbitRadius: 21,
    orbitalPeriodDays: 365.25,
    rotationPeriodHours: 23.93,
    axialTiltDeg: 23.44,
    orbitPhase: 4.2,
    colors: ["#1d4e89", "#2e86ab", "#3ba36b", "#7a5c3e"],
    diameterKm: 12756,
    distanceFromSunKm: 149_600_000,
    moons: 1,
    surfaceTemp: "-88 °C to 58 °C (avg 15 °C)",
    facts: [
      "The only known world to harbour life.",
      "71% of the surface is covered by liquid water.",
      "Earth's rotation is slowing by about 1.7 ms per century.",
    ],
    description:
      "Our home — the pale blue dot, the only place in the universe where life is known to exist.",
    hasClouds: true,
    atmosphereColor: "#4da6ff",
    maps: {
      day: "/textures/2k_earth_daymap.jpg",
      night: "/textures/2k_earth_nightmap.jpg",
      normal: "/textures/earth_normal_2048.jpg",
      clouds: "/textures/2k_earth_clouds.jpg",
    },
  },
  {
    id: "mars",
    name: "Mars",
    type: "planet",
    radius: 0.53,
    orbitRadius: 27,
    orbitalPeriodDays: 686.98,
    rotationPeriodHours: 24.62,
    axialTiltDeg: 25.19,
    orbitPhase: 5.5,
    colors: ["#c1583a", "#a14228", "#7e3420"],
    maps: { day: "/textures/2k_mars.jpg" },
    diameterKm: 6792,
    distanceFromSunKm: 227_900_000,
    moons: 2,
    surfaceTemp: "-153 °C to 20 °C (avg -63 °C)",
    facts: [
      "Home to Olympus Mons, the tallest volcano in the solar system (21.9 km).",
      "Valles Marineris is a canyon system as long as the USA is wide.",
      "Mars has seasons, polar ice caps, and dust storms that can engulf the planet.",
    ],
    description:
      "The red planet — a cold desert world and humanity's most likely next home.",
    hasCraters: true,
    atmosphereColor: "#e0846a",
    minorMoons: [
      { name: "Phobos", radius: 0.05, orbitRadius: 1.0, orbitalPeriodDays: 0.32, color: "#8d8478" },
      { name: "Deimos", radius: 0.04, orbitRadius: 1.45, orbitalPeriodDays: 1.26, color: "#9a9183" },
    ],
  },
  {
    id: "jupiter",
    name: "Jupiter",
    type: "planet",
    radius: 4.2,
    orbitRadius: 38,
    orbitalPeriodDays: 4332.59,
    rotationPeriodHours: 9.93,
    axialTiltDeg: 3.13,
    orbitPhase: 1.3,
    colors: ["#d9b38c", "#b88a5e", "#e8d6b8", "#a06a42", "#caa472"],
    maps: { day: "/textures/2k_jupiter.jpg" },
    diameterKm: 142984,
    distanceFromSunKm: 778_500_000,
    moons: 95,
    surfaceTemp: "-108 °C (cloud tops)",
    facts: [
      "More than twice as massive as all other planets combined.",
      "The Great Red Spot is a storm larger than Earth, raging for 350+ years.",
      "Fastest rotation of any planet — a day lasts under 10 hours.",
    ],
    description:
      "The king of planets — a gas giant whose gravity shields the inner solar system from comets.",
    minorMoons: [
      { name: "Io", radius: 0.15, orbitRadius: 6.3, orbitalPeriodDays: 1.77, color: "#d8c25a" },
      { name: "Europa", radius: 0.13, orbitRadius: 7.4, orbitalPeriodDays: 3.55, color: "#cdb9a5" },
      { name: "Ganymede", radius: 0.2, orbitRadius: 8.8, orbitalPeriodDays: 7.15, color: "#9a8c7c" },
      { name: "Callisto", radius: 0.18, orbitRadius: 10.4, orbitalPeriodDays: 16.69, color: "#6e655b" },
    ],
  },
  {
    id: "saturn",
    name: "Saturn",
    type: "planet",
    radius: 3.6,
    orbitRadius: 50,
    orbitalPeriodDays: 10759.22,
    rotationPeriodHours: 10.7,
    axialTiltDeg: 26.73,
    orbitPhase: 3.7,
    colors: ["#e8d8a8", "#d6bf8a", "#c4a96e", "#e8dcc0"],
    maps: { day: "/textures/2k_saturn.jpg" },
    diameterKm: 120536,
    distanceFromSunKm: 1_434_000_000,
    moons: 146,
    surfaceTemp: "-139 °C (cloud tops)",
    facts: [
      "Saturn's rings span 282,000 km but are only ~10 m thick in places.",
      "It is the least dense planet — it would float in water.",
      "Its moon Titan has lakes and rivers of liquid methane.",
    ],
    description:
      "The jewel of the solar system — famous for the most spectacular ring system of any planet.",
    hasRings: true,
    minorMoons: [
      { name: "Enceladus", radius: 0.07, orbitRadius: 8.9, orbitalPeriodDays: 1.37, color: "#e8eef2" },
      { name: "Rhea", radius: 0.1, orbitRadius: 9.8, orbitalPeriodDays: 4.52, color: "#c2bcb2" },
      { name: "Titan", radius: 0.18, orbitRadius: 11.2, orbitalPeriodDays: 15.95, color: "#d8a44c" },
    ],
  },
  {
    id: "uranus",
    name: "Uranus",
    type: "planet",
    radius: 1.9,
    orbitRadius: 62,
    orbitalPeriodDays: 30688.5,
    rotationPeriodHours: -17.24,
    axialTiltDeg: 97.77,
    orbitPhase: 0.4,
    colors: ["#bfe6e8", "#9fd8dc", "#7cc4cc"],
    maps: { day: "/textures/2k_uranus.jpg" },
    diameterKm: 51118,
    distanceFromSunKm: 2_871_000_000,
    moons: 28,
    surfaceTemp: "-195 °C",
    facts: [
      "Uranus rotates on its side — its axis is tilted 98°.",
      "Each pole gets 42 years of continuous sunlight, then 42 years of darkness.",
      "The coldest planetary atmosphere in the solar system (-224 °C recorded).",
    ],
    description:
      "The sideways ice giant — knocked onto its side by an ancient collision, it rolls around the Sun.",
    atmosphereColor: "#a5e3e8",
    minorMoons: [
      { name: "Miranda", radius: 0.05, orbitRadius: 3.0, orbitalPeriodDays: 1.41, color: "#b8c4c8" },
      { name: "Titania", radius: 0.1, orbitRadius: 3.9, orbitalPeriodDays: 8.71, color: "#a8a098" },
      { name: "Oberon", radius: 0.1, orbitRadius: 4.7, orbitalPeriodDays: 13.46, color: "#988f85" },
    ],
  },
  {
    id: "neptune",
    name: "Neptune",
    type: "planet",
    radius: 1.85,
    orbitRadius: 72,
    orbitalPeriodDays: 60182,
    rotationPeriodHours: 16.11,
    axialTiltDeg: 28.32,
    orbitPhase: 5.9,
    colors: ["#3a5fcd", "#2c4bb5", "#5577dd"],
    maps: { day: "/textures/2k_neptune.jpg" },
    diameterKm: 49528,
    distanceFromSunKm: 4_495_000_000,
    moons: 16,
    surfaceTemp: "-201 °C",
    facts: [
      "Winds on Neptune reach 2,100 km/h — the fastest in the solar system.",
      "It was discovered by mathematics before it was seen through a telescope.",
      "One Neptune year lasts 165 Earth years — it has completed just one orbit since discovery.",
    ],
    description:
      "The windswept outer sentinel — a deep-blue ice giant at the edge of the planetary system.",
    atmosphereColor: "#5577ee",
    minorMoons: [
      { name: "Triton", radius: 0.13, orbitRadius: 3.6, orbitalPeriodDays: -5.88, color: "#d8d2e0" },
      { name: "Proteus", radius: 0.06, orbitRadius: 2.8, orbitalPeriodDays: 1.12, color: "#8a8694" },
    ],
  },
];

export const MOON: BodyData = {
  id: "moon",
  name: "Moon",
  type: "moon",
  parentId: "earth",
  radius: 0.27,
  orbitRadius: 2.2,
  orbitalPeriodDays: 27.32,
  rotationPeriodHours: 655.7,
  axialTiltDeg: 6.68,
  orbitPhase: 0,
  colors: ["#c8c8c8", "#a0a0a0", "#787878"],
  diameterKm: 3475,
  distanceFromSunKm: 149_600_000,
  moons: 0,
  surfaceTemp: "-173 °C to 127 °C",
  facts: [
    "The Moon is drifting away from Earth at ~3.8 cm per year.",
    "It always shows the same face to Earth (tidally locked).",
    "Moonquakes can last up to an hour.",
  ],
  description:
    "Earth's constant companion — its gravity drives the tides and steadies our planet's tilt.",
  hasCraters: true,
  maps: { day: "/textures/2k_moon.jpg" },
};

/** Every selectable body, in tour order: Sun → Mercury → … → Neptune (Moon after Earth) */
export const BODIES: BodyData[] = [
  SUN,
  PLANETS[0],
  PLANETS[1],
  PLANETS[2],
  MOON,
  ...PLANETS.slice(3),
];

export const getBody = (id: string): BodyData | undefined =>
  BODIES.find((b) => b.id === id);
