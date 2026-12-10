import { ShipParameters } from './types';
import { STOCK_SHIPS, STOCK_SHIP_META, countNacelles } from './ships';

export type Archetype = 'Cruiser' | 'Explorer' | 'Escort' | 'Dreadnought' | 'Surprise Me!';
export type SolidArchetype = Exclude<Archetype, 'Surprise Me!'>;

// Every generated ship starts from a stock design of the same role.
// Stock geometry is known to be connected, so random ships never fall apart.
export const ARCHETYPE_BASES: Record<SolidArchetype, string[]> = {
  Cruiser: ['Excelsior Class', 'Stargazer Class', 'Advanced Enterprise', 'Enterprise NX-01'],
  Explorer: ['Galaxy Class', 'Crossfield Class'],
  Escort: ['Voyager', 'Crossfield Class'],
  Dreadnought: ['Belisarius Class', 'Galaxy Class', 'Excelsior Class'],
};

export const ARCHETYPE_INFO: Record<Archetype, { label: string; blurb: string }> = {
  Cruiser: { label: 'Cruiser', blurb: 'Balanced saucer-and-pylon cruiser. The classic Starfleet shape.' },
  Explorer: { label: 'Explorer', blurb: 'Large saucer, wide hull and long range. Big and graceful.' },
  Escort: { label: 'Escort', blurb: 'Compact and sleek. Small hull, tight nacelle spacing.' },
  Dreadnought: { label: 'Dreadnought', blurb: 'Heavy four-nacelle layout with broad pylons.' },
  'Surprise Me!': { label: 'Surprise Me!', blurb: 'Pick one of the four roles at random.' },
};

const SOLID_ARCHETYPES: SolidArchetype[] = ['Cruiser', 'Explorer', 'Escort', 'Dreadnought'];

type PaletteName = 'federation' | 'tactical' | 'science' | 'refit';

interface Palette {
  bussard: string[];
  deflector: string[];
  grills: string[];
  impulse: string[];
  windows: string[];
}

const PALETTES: Record<PaletteName, Palette> = {
  federation: {
    bussard: ['#ff4400', '#ff8822', '#e36363'],
    deflector: ['#00aaff', '#88ddff', '#003366', '#4249ff'],
    grills: ['#0048ff', '#499dfd', '#050515', '#1876f2'],
    impulse: ['#dd4422', '#ff8866'],
    windows: ['#ffffaa', '#aaccff', '#ffffff'],
  },
  tactical: {
    bussard: ['#e51f1f', '#ff8800', '#ff4400'],
    deflector: ['#ffcc00', '#ffaa00', '#600000', '#ff8800'],
    grills: ['#ff0000', '#ff4400', '#110000', '#880000'],
    impulse: ['#aa2222', '#ff6666'],
    windows: ['#ffffaa', '#ffccaa'],
  },
  science: {
    bussard: ['#00fbff', '#0055ff', '#001dfa'],
    deflector: ['#00ffff', '#005588', '#ffffff', '#00eeff'],
    grills: ['#499dfd', '#00aaff', '#050515', '#00e1ff'],
    impulse: ['#2255ff', '#88aaff'],
    windows: ['#aaccff', '#eefeff'],
  },
  refit: {
    bussard: ['#ff7a1a', '#ffb347', '#f5e0c0'],
    deflector: ['#ffd27a', '#88ddff', '#2a1a0a', '#ffe6a3'],
    grills: ['#88c8ff', '#ffffff', '#050515', '#5fa8ff'],
    impulse: ['#ffaa33', '#ffd9a0'],
    windows: ['#ffffcc', '#ffe6b3'],
  },
};

const THEME_BY_ARCHETYPE: Record<SolidArchetype, PaletteName[]> = {
  Cruiser: ['federation', 'federation', 'refit', 'science'],
  Explorer: ['federation', 'federation', 'science', 'refit'],
  Escort: ['tactical', 'science', 'federation', 'tactical'],
  Dreadnought: ['tactical', 'tactical', 'federation'],
};

const rand = (min: number, max: number) => Math.random() * (max - min) + min;
const randInt = (min: number, max: number) => Math.floor(rand(min, max + 1));
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const vary = (value: number, percent: number) => value * rand(1 - percent, 1 + percent);
const nudge = (value: number, amount: number) => value + rand(-amount, amount);
const chance = (probability: number) => Math.random() < probability;

const BUSSARD_TYPES = ['TOS', 'TNG', 'TNG Swirl', 'Radiator'] as const;
const GRILL_ANIMS = ['Flow', 'Pulse', 'Plasma Balls', 'Linear Bands'] as const;
const GRILL_ORIENTATIONS = ['Horizontal', 'Vertical'] as const;

const dishTypeFor = (archetype: SolidArchetype): ShipParameters['engineering_dishType'] => {
  switch (archetype) {
    case 'Explorer':
      return pick(['Vortex', 'Advanced Refit', 'Movie Refit'] as const);
    case 'Escort':
      return pick(['Pulse', 'Vortex', 'Movie Refit'] as const);
    case 'Dreadnought':
      return pick(['Vortex', 'Advanced Refit'] as const);
    default:
      return pick(['Movie Refit', 'Advanced Refit', 'Pulse', 'Vortex'] as const);
  }
};

// Recolours and re-details a ship. Geometry is left alone on purpose.
const restyle = (
  p: ShipParameters,
  archetype: SolidArchetype,
  era: string,
  keepRegistry: boolean,
) => {
  const theme = PALETTES[pick(THEME_BY_ARCHETYPE[archetype])];

  if (!keepRegistry) {
    p.ship_registry = era === '22nd' ? `NX-${randInt(100, 999)}` : `NCC-${randInt(1000, 99999)}`;
  }

  // Texture seeds and window lights
  p.texture_seed = randInt(0, 1000);
  p.texture_density = rand(0.4, 0.85);
  p.texture_panel_color_variation = rand(0.03, 0.09);
  p.texture_window_color1 = pick(theme.windows);
  p.texture_window_color2 = pick(theme.windows);
  p.texture_window_density = rand(0.3, 0.75);

  p.saucer_texture_seed = randInt(0, 1000);
  p.saucer_texture_window_bands = randInt(2, 7);
  p.saucer_texture_window_density = rand(0.35, 0.85);
  p.saucer_texture_lit_window_fraction = rand(0.2, 0.6);
  p.saucer_texture_panel_color_variation = rand(0.03, 0.10);
  p.saucer_texture_window_color1 = pick(theme.windows);
  p.saucer_texture_window_color2 = pick(theme.windows);
  p.saucer_texture_name_top_orientation = pick(['Upright', 'Outward'] as const);
  p.saucer_texture_registry_top_orientation = pick(['Upright', 'Outward'] as const);
  p.saucer_texture_name_bottom_orientation = 'Outward';
  p.saucer_texture_registry_bottom_orientation = 'Outward';
  p.saucer_texture_name_top_distance = rand(0.35, 0.45);
  p.saucer_texture_registry_top_distance = rand(0.30, 0.40);

  p.engineering_texture_seed = randInt(0, 1000);
  p.engineering_texture_window_bands = randInt(3, 8);
  p.engineering_texture_window_density = rand(0.35, 0.75);
  p.engineering_texture_lit_window_fraction = rand(0.15, 0.45);
  p.engineering_texture_window_color1 = pick(theme.windows);
  p.engineering_texture_window_color2 = pick(theme.windows);
  p.engineering_texture_registry_toggle = chance(0.8);
  p.engineering_texture_pennant_toggle = chance(0.35);
  p.engineering_texture_delta_toggle = p.engineering_texture_pennant_toggle && chance(0.5);

  p.neck_texture_seed = randInt(0, 1000);
  p.neck_texture_window_density = rand(0.25, 0.65);
  p.neck_texture_window_lanes = randInt(6, 16);
  p.neck_texture_window_color1 = pick(theme.windows);
  p.neck_texture_window_color2 = pick(theme.windows);
  p.neck_texture_torpedo_launcher_toggle = chance(0.7);

  p.bridge_texture_seed = randInt(0, 1000);
  p.bridge_texture_light_density = rand(0.3, 0.7);
  p.bridge_texture_window_color1 = pick(theme.windows);
  p.bridge_texture_window_color2 = pick(theme.windows);
  p.bridge_texture_light_color1 = pick(theme.windows);

  p.nacelle_texture_seed = randInt(0, 1000);
  p.nacelle_texture_window_density = rand(0, 0.4);
  p.nacelle_texture_window_color1 = pick(theme.windows);
  p.nacelle_texture_window_color2 = pick(theme.windows);
  p.nacelle_texture_pennant_toggle = chance(0.45);
  p.nacelle_texture_delta_toggle = p.nacelle_texture_pennant_toggle && chance(0.6);

  // Bussard collectors
  p.nacelle_bussardType = pick(BUSSARD_TYPES);
  p.nacelle_bussardColor1 = pick(theme.bussard);
  p.nacelle_bussardColor2 = pick(theme.bussard);
  p.nacelle_bussardColor3 = pick(theme.bussard);
  p.nacelle_bussardGlowIntensity = rand(0.6, 3.6);
  p.nacelle_bussardShellOpacity = rand(0.18, 0.5);
  p.nacelle_bussardAnimSpeed = rand(-0.5, 0.6);
  p.nacelle_bussardSubtleVanes = chance(0.5);
  p.nacelle_bussardVaneCount = randInt(2, 10);
  p.nacelle_bussardVaneLength = rand(0.6, 1.4);

  // Warp grills
  p.nacelle_grill_toggle = chance(0.9);
  p.nacelle_grill_anim_type = pick(GRILL_ANIMS);
  p.nacelle_grill_orientation = pick(GRILL_ORIENTATIONS);
  p.nacelle_grill_color1 = pick(theme.grills);
  p.nacelle_grill_color2 = pick(theme.grills);
  p.nacelle_grill_color3 = pick(theme.grills);
  p.nacelle_grill_intensity = rand(0.8, 3.6);
  p.nacelle_grill_animSpeed = rand(0.05, 1.2);
  p.nacelle_grill_line_count = randInt(30, 110);
  p.nacelle_grill_softness = rand(0.02, 0.3);

  // Deflector dish
  p.engineering_dishType = dishTypeFor(archetype);
  p.engineering_dishColor1 = pick(theme.deflector);
  p.engineering_dishColor2 = pick(theme.deflector);
  p.engineering_dishColor3 = pick(theme.deflector);
  p.engineering_dishColor4 = pick(theme.deflector);
  p.engineering_dishGlowIntensity = rand(0.8, 3.6);

  // Impulse engines
  p.sublight_color1 = pick(theme.impulse);
  p.sublight_color2 = pick(theme.impulse);
  p.sublight_glowIntensity = rand(1.5, 4);
};

// Safe proportion changes. These do not move attachment points apart,
// because pylons and necks are recomputed from the hull dimensions.
const varyProportions = (p: ShipParameters, archetype: SolidArchetype) => {
  // Hull scale changes the silhouette. The neck and pylons are rebuilt from
  // the hull dimensions, so their attachment points stay connected.
  const baseRadius = p.primary_radius;
  p.primary_radius = clamp(p.primary_radius * rand(0.88, 1.12), 6, 38);
  const radiusScale = p.primary_radius / baseRadius;
  const thicknessScale = rand(0.94, 1.06);

  p.primary_thickness = clamp(p.primary_thickness * thicknessScale, 1, 20);
  p.primary_y = clamp(nudge(p.primary_y, p.primary_radius * 0.03), -40, 40);
  p.primary_pointiness = clamp(nudge(p.primary_pointiness, 0.08), -0.9, 1.2);
  p.primary_widthRatio = clamp(vary(p.primary_widthRatio, 0.05), 0.6, 1.8);
  p.primary_notch_fore = clamp(nudge(p.primary_notch_fore, 0.05), -0.5, 0.7);
  p.primary_notch_aft = clamp(nudge(p.primary_notch_aft, 0.05), -0.5, 0.7);

  // Keep the impulse engines on the saucer rim as the saucer changes size.
  p.sublight_x = clamp(p.sublight_x * radiusScale, 0, 10);
  p.sublight_y = clamp(p.primary_y + (p.sublight_y - p.primary_y) * radiusScale, -40, 40);
  p.sublight_z = clamp(p.primary_z + (p.sublight_z - p.primary_z) * thicknessScale, -20, 20);

  const engineLengthScale = rand(0.9, 1.1);
  p.engineering_length = clamp(p.engineering_length * engineLengthScale, 10, 30);
  p.engineering_radius = clamp(p.engineering_radius * rand(0.9, 1.1), 0.7, 4.5);
  p.engineering_y = clamp(nudge(p.engineering_y, p.engineering_length * 0.02), -50, 30);
  p.engineering_widthRatio = clamp(vary(p.engineering_widthRatio, 0.1), 0.8, 5);
  p.engineering_skew = clamp(nudge(p.engineering_skew, 0.15), -1.5, 1.5);
  p.engineering_undercut = clamp(nudge(p.engineering_undercut, 0.1), 0, 0.95);
  p.engineering_topcut = clamp(nudge(p.engineering_topcut, 0.08), 0, 0.9);

  p.neck_primaryThickness = clamp(p.neck_primaryThickness * Math.sqrt(radiusScale), 0.2, 5);
  p.neck_primaryThickness = clamp(vary(p.neck_primaryThickness, 0.08), 0.2, 5);

  p.nacelle_x = clamp(vary(p.nacelle_x, 0.08), 2, 19.5);
  p.nacelle_y = clamp(nudge(p.nacelle_y, p.nacelle_length * 0.04), -40, 60);
  p.nacelle_z = clamp(nudge(p.nacelle_z, p.nacelle_radius * 0.15), -15, 15);
  p.nacelle_length = clamp(vary(p.nacelle_length, 0.06), 5, 50);
  p.nacelle_radius = clamp(vary(p.nacelle_radius, 0.08), 0.5, 3.5);
  p.nacelle_widthRatio = clamp(vary(p.nacelle_widthRatio, 0.08), 0.4, 1.9);
  p.nacelle_foreTaper = clamp(vary(p.nacelle_foreTaper, 0.08), 0.4, 2.6);
  p.nacelle_aftTaper = clamp(vary(p.nacelle_aftTaper, 0.08), 0.4, 2.6);
  p.nacelle_foreCurve = clamp(vary(p.nacelle_foreCurve, 0.08), 0.5, 2.2);
  p.nacelle_aftCurve = clamp(vary(p.nacelle_aftCurve, 0.08), 0.5, 2.2);
  p.nacelle_bussardRadius = clamp(vary(p.nacelle_bussardRadius, 0.08), 0.5, 2);

  p.pylon_thickness = clamp(vary(p.pylon_thickness, 0.08), 0.1, 1.5);
  p.pylon_midPointOffset = clamp(p.pylon_midPointOffset, 0.35, 0.65);

  // Escorts look best with tight nacelles and no lower assembly.
  if (archetype === 'Escort') {
    p.nacelle_x = clamp(p.nacelle_x, 2, 9.5);
    p.pylon_thickness = clamp(p.pylon_thickness * 1.15, 0.1, 1.2);
  }
};

// Four-nacelle layout for dreadnoughts. The lower nacelles mirror the upper
// pair in shape and style, and hang below the engineering hull.
export function generateShipParameters(archetype: Archetype): ShipParameters {
  const target = archetype === 'Surprise Me!' ? pick(SOLID_ARCHETYPES) : archetype;
  const baseName = pick(ARCHETYPE_BASES[target]);
  const base = STOCK_SHIPS[baseName] ?? STOCK_SHIPS['Galaxy Class'];
  const p: ShipParameters = { ...base };

  const era = STOCK_SHIP_META[baseName]?.era ?? '24th';

  // A generator always produces a complete, consistent ship, independent of
  // the design that was open before.
  p.nacelle_toggle = true;
  p.pylon_toggle = true;
  p.primary_toggle = true;
  p.engineering_toggle = true;
  p.neck_toggle = true;
  p.sublight_toggle = true;
  p.nacelleLower_toggle = false;
  p.pylonLower_toggle = false;
  p.boomLower_toggle = false;

  restyle(p, target, era, false);
  varyProportions(p, target);

  if (target === 'Dreadnought') {
    buildDreadnoughtLowerAssembly(p);
  }

  return p;
}

/** Copies the upper nacelle style onto the lower pair so both match. */
function syncLowerNacelleStyle(p: ShipParameters) {
  // Sync even while the lower pair is hidden, so enabling it later shows a
  // matching design instead of stale colours.
  p.nacelleLower_bussardType = p.nacelle_bussardType;
  p.nacelleLower_bussardColor1 = p.nacelle_bussardColor1;
  p.nacelleLower_bussardColor2 = p.nacelle_bussardColor2;
  p.nacelleLower_bussardColor3 = p.nacelle_bussardColor3;
  p.nacelleLower_bussardGlowIntensity = p.nacelle_bussardGlowIntensity;
  p.nacelleLower_bussardShellOpacity = p.nacelle_bussardShellOpacity;
  p.nacelleLower_bussardRadius = p.nacelle_bussardRadius;
  p.nacelleLower_bussardWidthRatio = p.nacelle_bussardWidthRatio;
  p.nacelleLower_bussardCurvature = p.nacelle_bussardCurvature;
  p.nacelleLower_bussardVaneCount = p.nacelle_bussardVaneCount;
  p.nacelleLower_bussardVaneLength = p.nacelle_bussardVaneLength;
  p.nacelleLower_bussardSubtleVanes = p.nacelle_bussardSubtleVanes;
  p.nacelleLower_bussardAnimSpeed = p.nacelle_bussardAnimSpeed;
  p.nacelleLower_bussardSkewVertical = p.nacelle_bussardSkewVertical;
  p.nacelleLower_bussardYOffset = p.nacelle_bussardYOffset;
  p.nacelleLower_bussardZOffset = p.nacelle_bussardZOffset;

  p.nacelleLower_grill_toggle = p.nacelle_grill_toggle;
  p.nacelleLower_grill_length = p.nacelle_grill_length;
  p.nacelleLower_grill_width = p.nacelle_grill_width;
  p.nacelleLower_grill_vertical_offset = p.nacelle_grill_vertical_offset;
  p.nacelleLower_grill_rotation = p.nacelle_grill_rotation;
  p.nacelleLower_grill_color1 = p.nacelle_grill_color1;
  p.nacelleLower_grill_color2 = p.nacelle_grill_color2;
  p.nacelleLower_grill_color3 = p.nacelle_grill_color3;
  p.nacelleLower_grill_intensity = p.nacelle_grill_intensity;
  p.nacelleLower_grill_animSpeed = p.nacelle_grill_animSpeed;
  p.nacelleLower_grill_anim_type = p.nacelle_grill_anim_type;
  p.nacelleLower_grill_orientation = p.nacelle_grill_orientation;
  p.nacelleLower_grill_rounding = p.nacelle_grill_rounding;
  p.nacelleLower_grill_skew = p.nacelle_grill_skew;
  p.nacelleLower_grill_softness = p.nacelle_grill_softness;
  p.nacelleLower_grill_base_glow = p.nacelle_grill_base_glow;
  p.nacelleLower_grill_line_count = p.nacelle_grill_line_count;
}

/** Recolours and re-details the ship on screen without changing its shape. */
export function refitShip(current: ShipParameters): ShipParameters {
  const p: ShipParameters = { ...current };
  const profile = countNacelles(p) >= 4 ? 'Dreadnought' : pick(SOLID_ARCHETYPES);
  restyle(p, profile, '24th', true);
  syncLowerNacelleStyle(p);
  return p;
}

function buildDreadnoughtLowerAssembly(p: ShipParameters) {
  p.nacelleLower_toggle = true;
  p.pylonLower_toggle = true;
  p.boomLower_toggle = false;

  p.nacelleLower_length = p.nacelle_length;
  p.nacelleLower_radius = p.nacelle_radius;
  p.nacelleLower_widthRatio = p.nacelle_widthRatio;
  p.nacelleLower_foreTaper = p.nacelle_foreTaper;
  p.nacelleLower_aftTaper = p.nacelle_aftTaper;
  p.nacelleLower_foreCurve = p.nacelle_foreCurve;
  p.nacelleLower_aftCurve = p.nacelle_aftCurve;
  p.nacelleLower_skew = p.nacelle_skew;
  p.nacelleLower_slant = p.nacelle_slant;
  p.nacelleLower_undercut_top = p.nacelle_undercut_top;
  p.nacelleLower_undercut_top_start = p.nacelle_undercut_top_start;
  p.nacelleLower_undercut_top_curve = p.nacelle_undercut_top_curve;
  p.nacelleLower_undercut_bottom = p.nacelle_undercut_bottom;
  p.nacelleLower_undercut_bottom_start = p.nacelle_undercut_bottom_start;
  p.nacelleLower_undercut_bottom_curve = p.nacelle_undercut_bottom_curve;
  p.nacelleLower_undercut_inward = p.nacelle_undercut_inward;
  p.nacelleLower_undercut_inward_start = p.nacelle_undercut_inward_start;
  p.nacelleLower_undercut_inward_curve = p.nacelle_undercut_inward_curve;
  p.nacelleLower_undercut_outward = p.nacelle_undercut_outward;
  p.nacelleLower_undercut_outward_start = p.nacelle_undercut_outward_start;
  p.nacelleLower_undercut_outward_curve = p.nacelle_undercut_outward_curve;

  p.nacelleLower_segments = p.nacelle_segments;
  p.nacelleLower_rotation = p.nacelle_rotation;
  p.nacelleLower_y = p.nacelle_y;
  p.nacelleLower_x = clamp(p.nacelle_x * 0.9, 2, 14.5);
  p.nacelleLower_z = clamp(
    Math.min(
      p.nacelle_z - p.nacelle_radius * 2.2,
      p.engineering_z - p.engineering_radius - p.nacelle_radius * 1.4,
    ),
    -9.5,
    9.5,
  );

  syncLowerNacelleStyle(p);

  p.pylonLower_nacelleForeOffset = 0.5;
  p.pylonLower_nacelleAftOffset = 0.5;
  p.pylonLower_nacelleVerticalOffset = 0;
  p.pylonLower_engineeringForeOffset = 0.62;
  p.pylonLower_engineeringAftOffset = 0.38;
  p.pylonLower_boomForeAftOffset = 0;
  p.pylonLower_engineeringZOffset = 0;
  p.pylonLower_baseSpread = 0;
  p.pylonLower_midPointOffset = 0.5;
  p.pylonLower_midPointOffsetX = 0;
  p.pylonLower_midPointOffsetY = 0;
  p.pylonLower_midPointOffsetZ = 0;
  p.pylonLower_thickness = clamp(p.pylon_thickness * 1.1, 0.1, 2);
  p.pylonLower_subdivisions = p.pylon_subdivisions;
  p.pylonLower_elbowLength_toggle = false;
}
