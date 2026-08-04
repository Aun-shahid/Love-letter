/**
 * RoadSign — the panneaux of Act 6, drawn as inline SVG.
 *
 * WHY SVG AND NOT SPRITES
 *   French signs are pure geometry: an equilateral triangle, a disc, a ring
 *   nine parts wide out of ninety. Drawing them means no image licences to
 *   worry about, no atlas to load, and they stay sharp whether the quiz shows
 *   one at 64px or the retake screen shows six at 40px.
 *
 * WHY IT MATTERS THAT THEY ARE RIGHT
 *   Act 6 is the one exam the mirror world cannot forge for her. That only
 *   works if the signs are the real ones. A sign that is nearly a sign is a
 *   flattering copy, which is the thing the whole act is arguing against. So:
 *   red rings, not red boxes. Yellow diamonds only for priorité. No American
 *   hazard signage anywhere.
 *
 * EVERY SIGN IS A 0 0 100 100 viewBox
 *   so a triangle, a disc and a square can sit in the same row and read as the
 *   same size. Discs use r=45. Triangles use side 83 (they look bigger than a
 *   disc at equal bounding box, which is true of the real ones too).
 *
 * THE DANGER TRIANGLE'S USABLE FIELD (pictograms must fit inside this)
 *   The white interior is the triangle apex (50, 23.5), base y = 81.25,
 *   half-base 33.3. It is narrow at the top: at y=45 you have only x 38..62.
 *   Shared pictograms are authored in "picto space" — a 100x100 square sized
 *   for a disc — and squeezed into the triangle with IN_TRIANGLE.
 *
 * ACCESSIBILITY, DELIBERATELY OFF BY DEFAULT
 *   <RoadSign> renders aria-hidden with no <title> unless you pass `label`.
 *   During the code de la route the sign's name IS the answer; putting it in
 *   the DOM hands the exam to anyone with a screen reader or an inspector.
 *   Pass label after she answers, on the review screen, where naming it is the
 *   point.
 */

import React from 'react';

/* ------------------------------------------------------------------ palette */

/**
 * Approximating the retroreflective standards for a screen. RAL 3020 traffic
 * red and RAL 5017 traffic blue are both darker in the flesh than they look
 * lit; these are nudged for a backlit panel.
 */
export const SIGN_COLOURS = {
  red: '#C1121C',
  blue: '#0F4C9C',
  yellow: '#F6C000',
  white: '#FFFFFF',
  black: '#171717',
  grey: '#5B5B5B',
  greyRim: '#3F3F3F',
  amber: '#F2A100',
  green: '#1B8A3B',
};

const {
  red: RED,
  blue: BLUE,
  yellow: YELLOW,
  white: WHITE,
  black: BLACK,
  grey: GREY,
  greyRim: GREY_RIM,
  amber: AMBER,
  green: GREEN,
} = SIGN_COLOURS;

/**
 * French sign numerals are set in Caractères, which is narrow. Nothing here
 * ships a font, so we take a grotesque and squeeze it with textLength —
 * which gets us the condensed look for free and, more usefully, guarantees
 * that "130" fits inside the ring exactly as well as "50" does.
 */
const SIGN_FONT = "'Helvetica Neue', Helvetica, Arial, 'Liberation Sans', sans-serif";

/** Squeeze a picto-space drawing into the danger triangle's white field. */
const IN_TRIANGLE = 'translate(50 61) scale(0.62) translate(-50 -50)';

/* ------------------------------------------------------------------- plates */

/**
 * Danger (type A). White equilateral triangle, point UP, thick red border,
 * black pictogram. Side 83, so height 71.9 — apex y=14, base y=86.
 * One path with a fat stroke: the stroke straddles the edge, which gives a
 * border of exactly its own width and rounded corners for free.
 */
const DangerPlate = ({ children }) => (
  <>
    <path
      d="M50 14 L91.5 86 L8.5 86 Z"
      fill={WHITE}
      stroke={RED}
      strokeWidth="9.5"
      strokeLinejoin="round"
    />
    {children}
  </>
);

/** Cédez le passage (AB3a). Same triangle, point DOWN, and empty — the empty
 *  interior is not laziness, the real sign has nothing in it. */
const GiveWayPlate = ({ children }) => (
  <>
    <path
      d="M8.5 14 L91.5 14 L50 86 Z"
      fill={WHITE}
      stroke={RED}
      strokeWidth="9.5"
      strokeLinejoin="round"
    />
    {children}
  </>
);

/**
 * Prohibition (type B). Disc r=45, red ring 9 wide — the European rule is
 * ring = diameter/10, and 90/10 = 9. Inner field radius is therefore 36.
 * `field` is white on almost everything and blue on the parking family.
 */
const ProhibitionPlate = ({ field = WHITE, children }) => (
  <>
    <circle cx="50" cy="50" r="45" fill={field} />
    <circle cx="50" cy="50" r="40.5" fill="none" stroke={RED} strokeWidth="9" />
    {children}
  </>
);

/**
 * End of prohibition. The important thing is what is NOT here: no red, at all.
 * White disc, thin dark rim, and the cancelled content in grey under a black
 * diagonal running lower-left to upper-right.
 */
const EndPlate = ({ children }) => (
  <>
    <circle cx="50" cy="50" r="45" fill={WHITE} />
    <circle cx="50" cy="50" r="43" fill="none" stroke={GREY_RIM} strokeWidth="3" />
    {children}
  </>
);

/** Obligation (type B21/B22). Solid blue disc, thin white rim, white pictogram. */
const ObligationPlate = ({ children }) => (
  <>
    <circle cx="50" cy="50" r="45" fill={WHITE} />
    <circle cx="50" cy="50" r="42.5" fill={BLUE} />
    {children}
  </>
);

/** Indication (type C). Blue panel with a thin white border, white pictogram.
 *  `wide` gives the landscape rectangle used for sens unique. */
const IndicationPlate = ({ wide = false, children }) =>
  wide ? (
    <>
      <rect x="3" y="24" width="94" height="52" rx="6" fill={WHITE} />
      <rect x="6.5" y="27.5" width="87" height="45" rx="3.5" fill={BLUE} />
      {children}
    </>
  ) : (
    <>
      <rect x="6" y="6" width="88" height="88" rx="7" fill={WHITE} />
      <rect x="9.5" y="9.5" width="81" height="81" rx="4" fill={BLUE} />
      {children}
    </>
  );

/* -------------------------------------------------------------- shared bits */

/**
 * Diagonal bars across a disc, chord-fitted so no corner escapes the circle.
 *
 * `dir` matters and is the detail people get wrong:
 *   'bl-tr'  lower-left to upper-right — the cancelling bar on every
 *            end-of-restriction sign (Vienna Convention specifies this way up).
 *   'tl-br'  upper-left to lower-right — the forbidding bar on prohibition
 *            signs, same slope as the ISO no-smoking slash.
 */
function diagonals({ count = 1, width = 7, radius = 43, colour = BLACK, dir = 'bl-tr', keyPrefix = 'd' }) {
  const k = Math.SQRT1_2;
  const ux = k;
  const uy = dir === 'bl-tr' ? -k : k;
  const px = -uy;
  const py = ux;
  const gap = width * 2;

  const bars = [];
  for (let i = 0; i < count; i += 1) {
    const offset = (i - (count - 1) / 2) * gap;
    const cx = 50 + px * offset;
    const cy = 50 + py * offset;
    // Longest half-chord whose CORNERS still land inside `radius`.
    const reach = Math.sqrt(Math.max(0, radius ** 2 - (Math.abs(offset) + width / 2) ** 2));
    bars.push(
      <line
        key={`${keyPrefix}${i}`}
        x1={(cx - ux * reach).toFixed(2)}
        y1={(cy - uy * reach).toFixed(2)}
        x2={(cx + ux * reach).toFixed(2)}
        y2={(cy + uy * reach).toFixed(2)}
        stroke={colour}
        strokeWidth={width}
      />,
    );
  }
  return bars;
}

/** Big centred numerals, condensed to fit whatever the digit count is. */
const Numerals = ({ value, fill = BLACK, size = 46, y = 51 }) => {
  const text = String(value);
  return (
    <text
      x="50"
      y={y}
      textAnchor="middle"
      dominantBaseline="central"
      fontFamily={SIGN_FONT}
      fontSize={size}
      fontWeight="700"
      textLength={text.length >= 3 ? 55 : 42}
      lengthAdjust="spacingAndGlyphs"
      fill={fill}
    >
      {text}
    </text>
  );
};

const rad = (deg) => (deg * Math.PI) / 180;
/** A point on a circle about (50,50), angle measured clockwise from 12 o'clock. */
const onCircle = (deg, r) => [50 + r * Math.sin(rad(deg)), 50 - r * Math.cos(rad(deg))];

/**
 * Three curved arrows in a ring, running ANTICLOCKWISE — which is how a
 * giratoire is taken in a country that drives on the right. Getting this
 * backwards makes it a British roundabout, which would be a different sign.
 */
function roundaboutArrows({ r = 25, width = 7.5, head = 11, colour = WHITE }) {
  return [0, 120, 240].flatMap((base, i) => {
    const from = base + 100;
    const to = base + 22;
    const [x1, y1] = onCircle(from, r);
    const [x2, y2] = onCircle(to, r);
    // Travelling anticlockwise on screen = decreasing angle = sweep-flag 0.
    const arc = `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 0 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
    const dx = -Math.cos(rad(to));
    const dy = -Math.sin(rad(to));
    const nx = -dy;
    const ny = dx;
    const tip = `${(x2 + dx * head).toFixed(2)} ${(y2 + dy * head).toFixed(2)}`;
    const left = `${(x2 + nx * head * 0.62).toFixed(2)} ${(y2 + ny * head * 0.62).toFixed(2)}`;
    const right = `${(x2 - nx * head * 0.62).toFixed(2)} ${(y2 - ny * head * 0.62).toFixed(2)}`;
    return [
      <path key={`arc${i}`} d={arc} fill="none" stroke={colour} strokeWidth={width} />,
      <path key={`head${i}`} d={`M${tip} L${left} L${right} Z`} fill={colour} />,
    ];
  });
}

/* ------------------------------------------------------------- pictograms */
/* Authored in "picto space": a 100x100 square sized for a disc. Use
   IN_TRIANGLE (or your own transform) to drop one into a danger triangle. */

/** Walking figure. Used on the blue pedestrian disc, the crossing signs, and
 *  — twice, at two heights — on the children sign. */
const Pedestrian = ({ colour = BLACK }) => (
  <g fill="none" stroke={colour} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="53" cy="28" r="8" fill={colour} stroke="none" />
    <path d="M53 38 L48 56" />
    <path d="M53 43 L42 52" />
    <path d="M53 43 L63 49" />
    <path d="M48 56 L38 76" />
    <path d="M48 56 L60 73" />
  </g>
);

const Bicycle = ({ colour = BLACK }) => (
  <g fill="none" stroke={colour} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="24" cy="64" r="14" />
    <circle cx="76" cy="64" r="14" />
    <path d="M24 64 L50 64 L43 42 L67 40 L50 64" />
    <path d="M24 64 L43 42" />
    <path d="M67 40 L76 64" />
    <path d="M37 40 h12" />
    <path d="M61 33 h12" />
    <path d="M67 40 L67 34" />
  </g>
);

/** A car seen from behind. 48 wide, 31 tall, centred near (50, 49.5). */
const CarRear = ({ colour = BLACK }) => (
  <g fill={colour}>
    <path d="M39 34 h22 l6 11 h-34 z" />
    <rect x="28" y="44" width="44" height="16" rx="3.5" />
    <rect x="26" y="56" width="9" height="9" rx="2.5" />
    <rect x="65" y="56" width="9" height="9" rx="2.5" />
  </g>
);

/** Straight arrow, point up. Rotate it for the diagonal obligation signs. */
const ArrowUp = ({ colour = WHITE }) => (
  <path d="M50 20 L70 46 H58 V78 H42 V46 H30 Z" fill={colour} />
);

/** Arrow that goes up and turns. `mirror` sends it left instead of right. */
const ArrowBend = ({ colour = WHITE, mirror = false }) => (
  <g transform={mirror ? 'translate(100 0) scale(-1 1)' : undefined}>
    <path
      d="M40 80 V52 A14 14 0 0 1 54 38 H66"
      fill="none"
      stroke={colour}
      strokeWidth="12"
    />
    <path d="M62 24 L84 38 L62 52 Z" fill={colour} />
  </g>
);

/* ------------------------------------------------------------------- SIGNS */

/**
 * key -> { family, label, art }
 *
 * `art` is the SVG innards only. <RoadSign> supplies the <svg> wrapper, so a
 * sign can also be dropped straight into a bigger scene drawing if you ever
 * want one leaning against a wall.
 *
 * `label` is the French name. It is data for the quiz and the review screen —
 * it is never rendered unless you ask for it. See the header.
 */
export const SIGNS = {
  /* ============================================================== DANGER
     White triangle, point up, red border, black pictogram. */

  'danger-other': {
    family: 'danger',
    label: 'Autres dangers',
    art: (
      <DangerPlate>
        <path d="M46.4 34 h7.2 l-1.5 30 h-4.2 z" fill={BLACK} />
        <circle cx="50" cy="72" r="3.8" fill={BLACK} />
      </DangerPlate>
    ),
  },

  'bend-right': {
    family: 'danger',
    label: 'Virage à droite',
    art: (
      <DangerPlate>
        <path d="M40 76 V62 Q40 50 52 50 H55" fill="none" stroke={BLACK} strokeWidth="10" />
        <path d="M55 42.5 L64 50 L55 57.5 Z" fill={BLACK} />
      </DangerPlate>
    ),
  },

  'bend-left': {
    family: 'danger',
    label: 'Virage à gauche',
    art: (
      <DangerPlate>
        <g transform="translate(100 0) scale(-1 1)">
          <path d="M40 76 V62 Q40 50 52 50 H55" fill="none" stroke={BLACK} strokeWidth="10" />
          <path d="M55 42.5 L64 50 L55 57.5 Z" fill={BLACK} />
        </g>
      </DangerPlate>
    ),
  },

  /* AB1. The plain black cross — a crossroads where the car on your right has
     priority, which is the rule everyone claims to have forgotten. */
  'priorite-a-droite': {
    family: 'danger',
    label: 'Priorité à droite',
    art: (
      <DangerPlate>
        <path d="M45.5 40 h9 v18 h13.5 v9 h-13.5 v11 h-9 v-11 h-13.5 v-9 h13.5 z" fill={BLACK} />
      </DangerPlate>
    ),
  },

  children: {
    family: 'danger',
    label: 'Endroit fréquenté par des enfants',
    art: (
      <DangerPlate>
        <g transform="translate(41 62) scale(0.40) translate(-50 -50)">
          <Pedestrian colour={BLACK} />
        </g>
        <g transform="translate(57 60) scale(0.46) translate(-50 -50)">
          <Pedestrian colour={BLACK} />
        </g>
      </DangerPlate>
    ),
  },

  'pedestrian-crossing-ahead': {
    family: 'danger',
    label: 'Passage pour piétons',
    art: (
      <DangerPlate>
        <g transform="translate(52 57) scale(0.5) translate(-50 -50)">
          <Pedestrian colour={BLACK} />
        </g>
        <g fill={BLACK}>
          <rect x="33" y="74" width="9" height="4" />
          <rect x="45" y="74" width="9" height="4" />
          <rect x="57" y="74" width="9" height="4" />
        </g>
      </DangerPlate>
    ),
  },

  roadworks: {
    family: 'danger',
    label: 'Travaux',
    art: (
      <DangerPlate>
        <g fill="none" stroke={BLACK} strokeWidth="5" strokeLinecap="round">
          <path d="M45 54 L46 66" />
          <path d="M46 66 L38 78" />
          <path d="M46 66 L56 76" />
          <path d="M45 57 L57 53" strokeWidth="4.5" />
          <path d="M38 70 L60 56" strokeWidth="4" />
        </g>
        <circle cx="45" cy="48" r="5" fill={BLACK} />
        <path d="M55 52 L65 56 L61 63 Z" fill={BLACK} />
        <path d="M29 78 q9-9 18-1 z" fill={BLACK} />
      </DangerPlate>
    ),
  },

  'slippery-road': {
    family: 'danger',
    label: 'Chaussée glissante',
    art: (
      <DangerPlate>
        <g transform="translate(50 54) scale(0.45) translate(-50 -50)">
          <CarRear colour={BLACK} />
        </g>
        <g fill="none" stroke={BLACK} strokeWidth="3.4" strokeLinecap="round">
          <path d="M41 63 q6 5 0 9 q-6 4 0 7" />
          <path d="M59 63 q6 5 0 9 q-6 4 0 7" />
        </g>
      </DangerPlate>
    ),
  },

  'level-crossing-barriers': {
    family: 'danger',
    label: 'Passage à niveau muni de barrières',
    art: (
      <DangerPlate>
        <g fill={BLACK}>
          <rect x="38" y="46" width="6" height="32" />
          <rect x="38" y="52" width="28" height="6" />
          <rect x="32" y="76" width="18" height="3.5" />
        </g>
      </DangerPlate>
    ),
  },

  /* A8. The steam locomotive, still, in 2026. */
  'level-crossing-no-barriers': {
    family: 'danger',
    label: 'Passage à niveau sans barrières',
    art: (
      <DangerPlate>
        <g fill={BLACK}>
          <rect x="34" y="57" width="7" height="8" />
          <rect x="45" y="61" width="6" height="4" />
          <rect x="55" y="57" width="14" height="14" rx="1.5" />
          <rect x="30" y="64" width="27" height="7" rx="1.5" />
          <rect x="27" y="70" width="44" height="3" />
          <circle cx="35" cy="75" r="4.2" />
          <circle cx="50" cy="75" r="4.2" />
          <circle cx="63" cy="75" r="3.4" />
        </g>
      </DangerPlate>
    ),
  },

  'roundabout-ahead': {
    family: 'danger',
    label: 'Carrefour à sens giratoire',
    art: (
      <DangerPlate>
        <g transform="translate(0 10)">
          {roundaboutArrows({ r: 13, width: 5, head: 7.5, colour: BLACK })}
        </g>
      </DangerPlate>
    ),
  },

  'traffic-signals': {
    family: 'danger',
    label: 'Feux tricolores',
    art: (
      <DangerPlate>
        <rect x="42" y="44" width="16" height="34" rx="3" fill={BLACK} />
        <circle cx="50" cy="51" r="4.4" fill={RED} />
        <circle cx="50" cy="61" r="4.4" fill={AMBER} />
        <circle cx="50" cy="71" r="4.4" fill={GREEN} />
      </DangerPlate>
    ),
  },

  'steep-descent': {
    family: 'danger',
    label: 'Descente dangereuse',
    art: (
      <DangerPlate>
        <text
          x="50"
          y="49"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={SIGN_FONT}
          fontSize="15"
          fontWeight="700"
          textLength="22"
          lengthAdjust="spacingAndGlyphs"
          fill={BLACK}
        >
          10%
        </text>
        <path d="M30 62 L74 78 L30 78 Z" fill={BLACK} />
      </DangerPlate>
    ),
  },

  /* ========================================================= PRIORITY SET */

  stop: {
    family: 'priority',
    label: 'Stop',
    art: (
      <>
        {/* Regular octagon, R=47, flat side on top. */}
        <path
          d="M67.99 6.58 L32.01 6.58 L6.58 32.01 L6.58 67.99 L32.01 93.42 L67.99 93.42 L93.42 67.99 L93.42 32.01 Z"
          fill={RED}
        />
        <path
          d="M64.54 14.89 L35.46 14.89 L14.89 35.46 L14.89 64.54 L35.46 85.11 L64.54 85.11 L85.11 64.54 L85.11 35.46 Z"
          fill="none"
          stroke={WHITE}
          strokeWidth="3.4"
        />
        <text
          x="50"
          y="51"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={SIGN_FONT}
          fontSize="26"
          fontWeight="700"
          textLength="58"
          lengthAdjust="spacingAndGlyphs"
          fill={WHITE}
        >
          STOP
        </text>
      </>
    ),
  },

  'give-way': {
    family: 'priority',
    label: 'Cédez le passage',
    art: <GiveWayPlate />,
  },

  /* AB6. The only yellow diamond in French signage. It means priority road —
     it does not mean hazard, whatever an American driver thinks. */
  'priority-road': {
    family: 'priority',
    label: 'Route à caractère prioritaire',
    art: (
      <>
        <path d="M50 4 L96 50 L50 96 L4 50 Z" fill={WHITE} stroke={BLACK} strokeWidth="1.6" />
        <path d="M50 15 L85 50 L50 85 L15 50 Z" fill={YELLOW} />
      </>
    ),
  },

  'end-of-priority-road': {
    family: 'priority',
    label: 'Fin de route à caractère prioritaire',
    art: (
      <>
        <path d="M50 4 L96 50 L50 96 L4 50 Z" fill={WHITE} stroke={BLACK} strokeWidth="1.6" />
        <path d="M50 15 L85 50 L50 85 L15 50 Z" fill={YELLOW} />
        {/* Lands flush on the two edges it meets, because it is parallel to
            the other two. That is why this bar looks right on the real sign. */}
        <line x1="27" y1="73" x2="73" y2="27" stroke={BLACK} strokeWidth="8" />
      </>
    ),
  },

  /* Croix de Saint-André — the one at the crossing itself, not a warning. */
  'level-crossing-cross': {
    family: 'priority',
    label: 'Croix de Saint-André',
    art: (
      <>
        {/* Arm length is set by the CORNERS, not the ends: rotated 45°, a bar
            of half-length L and half-height H reaches (L+H)/√2 from centre. */}
        <g fill={RED}>
          <rect x="-8" y="41" width="116" height="18" transform="rotate(45 50 50)" />
          <rect x="-8" y="41" width="116" height="18" transform="rotate(-45 50 50)" />
        </g>
        <g fill={WHITE}>
          <rect x="-6" y="44" width="112" height="12" transform="rotate(45 50 50)" />
          <rect x="-6" y="44" width="112" height="12" transform="rotate(-45 50 50)" />
        </g>
      </>
    ),
  },

  /* B15. Red marks whoever has to give way — here, her. */
  'give-way-to-oncoming': {
    family: 'prohibition',
    label: 'Cédez le passage à la circulation venant en sens inverse',
    art: (
      <ProhibitionPlate>
        <path d="M62 74 L62 40 L70 40 L58 24 L46 40 L54 40 L54 74 Z" fill={RED} />
        <path d="M38 26 L38 60 L32 60 L42 74 L52 60 L46 60 L46 26 Z" fill={BLACK} />
      </ProhibitionPlate>
    ),
  },

  /* C18. Same idea, other way round: red is the oncoming car, not her. */
  'priority-over-oncoming': {
    family: 'indication',
    label: 'Priorité par rapport à la circulation venant en sens inverse',
    art: (
      <IndicationPlate>
        <path d="M60 76 L60 36 L69 36 L55 18 L41 36 L50 36 L50 76 Z" fill={WHITE} />
        <path d="M32 24 L32 58 L26 58 L36 74 L46 58 L40 58 L40 24 Z" fill={RED} />
      </IndicationPlate>
    ),
  },

  /* ========================================================= PROHIBITION
     White disc, red ring, black pictogram. */

  'no-vehicles': {
    family: 'prohibition',
    label: 'Circulation interdite à tout véhicule',
    art: <ProhibitionPlate />,
  },

  /* B1. Not a ring — a SOLID red disc with a white bar. Different sign,
     different construction. */
  'no-entry': {
    family: 'prohibition',
    label: 'Sens interdit',
    art: (
      <>
        <circle cx="50" cy="50" r="45" fill={RED} />
        <rect x="5.8" y="41.5" width="88.4" height="17" fill={WHITE} />
      </>
    ),
  },

  /* B3. The overtaking car — the left one — is the red one. */
  'no-overtaking': {
    family: 'prohibition',
    label: 'Interdiction de dépasser',
    art: (
      <ProhibitionPlate>
        <g transform="translate(31 50) scale(0.62) translate(-50 -50)">
          <CarRear colour={RED} />
        </g>
        <g transform="translate(69 50) scale(0.62) translate(-50 -50)">
          <CarRear colour={BLACK} />
        </g>
      </ProhibitionPlate>
    ),
  },

  'no-right-turn': {
    family: 'prohibition',
    label: 'Interdiction de tourner à droite',
    art: (
      <ProhibitionPlate>
        <g transform="translate(50 52) scale(0.72) translate(-50 -50)">
          <ArrowBend colour={BLACK} />
        </g>
        {diagonals({ count: 1, width: 8, radius: 36, colour: RED, dir: 'tl-br' })}
      </ProhibitionPlate>
    ),
  },

  'no-left-turn': {
    family: 'prohibition',
    label: 'Interdiction de tourner à gauche',
    art: (
      <ProhibitionPlate>
        <g transform="translate(50 52) scale(0.72) translate(-50 -50)">
          <ArrowBend colour={BLACK} mirror />
        </g>
        {diagonals({ count: 1, width: 8, radius: 36, colour: RED, dir: 'tl-br' })}
      </ProhibitionPlate>
    ),
  },

  'no-cycles': {
    family: 'prohibition',
    label: 'Accès interdit aux cycles',
    art: (
      <ProhibitionPlate>
        <g transform="translate(50 50) scale(0.72) translate(-50 -50)">
          <Bicycle colour={BLACK} />
        </g>
      </ProhibitionPlate>
    ),
  },

  /* B6a1. Blue field, red ring, ONE red bar. */
  'no-parking': {
    family: 'prohibition',
    label: 'Stationnement interdit',
    art: (
      <ProhibitionPlate field={BLUE}>
        {diagonals({ count: 1, width: 9, radius: 40.5, colour: RED, dir: 'tl-br' })}
      </ProhibitionPlate>
    ),
  },

  /* B6d. Same, but both bars — no stopping at all. */
  'no-stopping': {
    family: 'prohibition',
    label: 'Arrêt et stationnement interdits',
    art: (
      <ProhibitionPlate field={BLUE}>
        {diagonals({ count: 1, width: 9, radius: 40.5, colour: RED, dir: 'tl-br', keyPrefix: 'a' })}
        {diagonals({ count: 1, width: 9, radius: 40.5, colour: RED, dir: 'bl-tr', keyPrefix: 'b' })}
      </ProhibitionPlate>
    ),
  },

  /* ======================================================== END OF LIMIT */

  'end-of-all-prohibitions': {
    family: 'end',
    label: 'Fin de toutes les interdictions précédemment signalées',
    art: <EndPlate>{diagonals({ count: 1, width: 7, radius: 43, colour: BLACK })}</EndPlate>,
  },

  'end-of-no-overtaking': {
    family: 'end',
    label: 'Fin d’interdiction de dépasser',
    art: (
      <EndPlate>
        <g transform="translate(31 50) scale(0.62) translate(-50 -50)">
          <CarRear colour={GREY} />
        </g>
        <g transform="translate(69 50) scale(0.62) translate(-50 -50)">
          <CarRear colour={GREY} />
        </g>
        {diagonals({ count: 1, width: 7, radius: 43, colour: BLACK })}
      </EndPlate>
    ),
  },

  /* ======================================================== OBLIGATION
     Solid blue disc, white pictogram. */

  'go-straight': {
    family: 'obligation',
    label: 'Direction obligatoire tout droit',
    art: (
      <ObligationPlate>
        <ArrowUp colour={WHITE} />
      </ObligationPlate>
    ),
  },

  'turn-right-obligatory': {
    family: 'obligation',
    label: 'Direction obligatoire à droite',
    art: (
      <ObligationPlate>
        <g transform="translate(50 52) scale(0.8) translate(-50 -50)">
          <ArrowBend colour={WHITE} />
        </g>
      </ObligationPlate>
    ),
  },

  'keep-right': {
    family: 'obligation',
    label: 'Contournement obligatoire par la droite',
    art: (
      <ObligationPlate>
        <g transform="rotate(45 50 50)">
          <ArrowUp colour={WHITE} />
        </g>
      </ObligationPlate>
    ),
  },

  roundabout: {
    family: 'obligation',
    label: 'Sens giratoire obligatoire',
    art: <ObligationPlate>{roundaboutArrows({ colour: WHITE })}</ObligationPlate>,
  },

  'cycle-path-obligatory': {
    family: 'obligation',
    label: 'Piste ou bande cyclable obligatoire',
    art: (
      <ObligationPlate>
        <g transform="translate(50 50) scale(0.78) translate(-50 -50)">
          <Bicycle colour={WHITE} />
        </g>
      </ObligationPlate>
    ),
  },

  'pedestrian-path-obligatory': {
    family: 'obligation',
    label: 'Chemin obligatoire pour piétons',
    art: (
      <ObligationPlate>
        <g transform="translate(50 50) scale(0.86) translate(-50 -50)">
          <Pedestrian colour={WHITE} />
        </g>
      </ObligationPlate>
    ),
  },

  'minimum-speed-30': {
    family: 'obligation',
    label: 'Vitesse minimale obligatoire 30',
    art: (
      <ObligationPlate>
        <Numerals value={30} fill={WHITE} />
      </ObligationPlate>
    ),
  },

  /* ========================================================= INDICATION
     Blue panel, white pictogram. */

  'one-way': {
    family: 'indication',
    label: 'Sens unique',
    art: (
      <IndicationPlate wide>
        <path d="M22 46 H62 V37 L80 50 L62 63 V54 H22 Z" fill={WHITE} />
      </IndicationPlate>
    ),
  },

  'dead-end': {
    family: 'indication',
    label: 'Impasse',
    art: (
      <IndicationPlate>
        <rect x="45" y="38" width="10" height="46" fill={WHITE} />
        <rect x="26" y="28" width="48" height="11" rx="1" fill={RED} />
      </IndicationPlate>
    ),
  },

  parking: {
    family: 'indication',
    label: 'Parc de stationnement',
    art: (
      <IndicationPlate>
        <text
          x="50"
          y="52"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={SIGN_FONT}
          fontSize="64"
          fontWeight="700"
          fill={WHITE}
        >
          P
        </text>
      </IndicationPlate>
    ),
  },

  'pedestrian-crossing': {
    family: 'indication',
    label: 'Passage pour piétons',
    art: (
      <IndicationPlate>
        <path d="M50 18 L82 76 L18 76 Z" fill={WHITE} />
        <g transform="translate(52 57) scale(0.48) translate(-50 -50)">
          <Pedestrian colour={BLACK} />
        </g>
        <g fill={BLACK}>
          <rect x="34" y="70" width="9" height="4" />
          <rect x="46" y="70" width="9" height="4" />
          <rect x="58" y="70" width="9" height="4" />
        </g>
      </IndicationPlate>
    ),
  },

  'cycle-path': {
    family: 'indication',
    label: 'Piste ou bande cyclable conseillée',
    art: (
      <IndicationPlate>
        <g transform="translate(50 50) scale(0.7) translate(-50 -50)">
          <Bicycle colour={WHITE} />
        </g>
      </IndicationPlate>
    ),
  },

  /* In France the autoroute is blue. The green ones are routes nationales,
     which is the sort of thing the code asks about. */
  motorway: {
    family: 'indication',
    label: 'Autoroute',
    art: (
      <IndicationPlate>
        <g fill={WHITE}>
          <path d="M26 80 L36 40 L22 40 L22 32 L44 32 L34 80 Z" />
          <path d="M74 80 L64 40 L78 40 L78 32 L56 32 L66 80 Z" />
          <rect x="47" y="44" width="6" height="12" />
          <rect x="47" y="62" width="6" height="12" />
        </g>
      </IndicationPlate>
    ),
  },
};

/* --------------------------------------------------- generated speed limits */

/**
 * B14 and its cancellation. A red ring with a black number, and the same
 * number in grey under a black slash. The pair is the cleanest illustration of
 * the whole prohibition/end-of-prohibition grammar, which is why the code de
 * la route leans on it so hard.
 */
export const SPEED_LIMITS = [30, 50, 70, 80, 90, 110, 130];

SPEED_LIMITS.forEach((kph) => {
  SIGNS[`speed-limit-${kph}`] = {
    family: 'prohibition',
    label: `Limitation de vitesse à ${kph} km/h`,
    art: (
      <ProhibitionPlate>
        <Numerals value={kph} fill={BLACK} />
      </ProhibitionPlate>
    ),
  };

  SIGNS[`end-of-speed-limit-${kph}`] = {
    family: 'end',
    label: `Fin de limitation de vitesse à ${kph} km/h`,
    art: (
      <EndPlate>
        <Numerals value={kph} fill={GREY} />
        {diagonals({ count: 1, width: 6, radius: 43, colour: BLACK })}
      </EndPlate>
    ),
  };
});

/* ------------------------------------------------- animals, and the rappel */

/**
 * A15b. Deer leaping right — the sign every road through the Vosges is lined
 * with, which is why the bank asks about it.
 */
SIGNS['wild-animals'] = {
  family: 'danger',
  label: 'Passage d\'animaux sauvages',
  art: (
    <DangerPlate>
      {/*
        The extra 0.82 is not decoration. IN_TRIANGLE alone put the antler tip
        at plate (64.3, 43.0) where the triangle's own edge is at 61.3 — the
        pictogram crossed its red border, which on a danger sign reads as a
        drawing mistake rather than a deer. The usable field narrows sharply
        towards the apex, so anything with a tall thin element on it has to be
        checked against the edge and not just against the viewBox.
      */}
      <g transform={IN_TRIANGLE}>
        <g transform="translate(50 55) scale(0.82) translate(-50 -55)" fill={BLACK}>
          {/* antlers */}
          <path d="M60 30 l3 -9 l2 6 l6 -6 l-3 9 z" />
          {/* head, neck, body, legs — one leaping silhouette */}
          <path d="M63 32 l4 4 l-3 6 l-9 4 z" />
          <path d="M30 78 l5 -17 c1.5 -6 6 -10 12 -11 l10 -2 l3 5 l-3 6 l-2 7 l6 15 h-6 l-5 -11 l-9 2 l-5 10 z" />
        </g>
      </g>
    </DangerPlate>
  ),
};

/**
 * "Rappel" — a reminder panel bolted under a limit that is already in force.
 * It is not a new limit and it does not restart anything, which is exactly the
 * confusion the bank tests, so it gets drawn as what it is: the same sign with
 * a little white plate underneath.
 */
SPEED_LIMITS.forEach((kph) => {
  SIGNS[`speed-limit-${kph}-rappel`] = {
    family: 'prohibition',
    label: `Rappel de limitation à ${kph} km/h`,
    art: (
      <>
        <g transform="translate(50 36) scale(0.7) translate(-50 -50)">
          <ProhibitionPlate>
            <Numerals value={kph} fill={BLACK} />
          </ProhibitionPlate>
        </g>
        <rect x="20" y="74" width="60" height="20" rx="2" fill={WHITE} stroke={BLACK} strokeWidth="2.5" />
        <text
          x="50" y="84.5" fill={BLACK} fontSize="13" fontFamily={SIGN_FONT}
          textAnchor="middle" dominantBaseline="central"
        >Rappel</text>
      </>
    ),
  };
});

/* ------------------------------------------------------------------ lookups */

/**
 * The question bank names some signs the way a learner would rather than the
 * way this file does. Rather than renaming thirty questions — or worse, letting
 * them render nothing — the everyday name resolves to the catalogue name here.
 *
 * Keep this map the ONLY place the two vocabularies meet. A question is allowed
 * to say "priority to the right"; the catalogue is not.
 */
export const SIGN_ALIASES = {
  'danger-children': 'children',
  'priority-to-the-right': 'priorite-a-droite',
  'end-priority-road': 'end-of-priority-road',
  'end-all-restrictions': 'end-of-all-prohibitions',
  'level-crossing': 'level-crossing-barriers',
  'speed-50': 'speed-limit-50',
  'end-speed-50': 'end-of-speed-limit-50',
  'speed-70-rappel': 'speed-limit-70-rappel',
};

/** Catalogue name for whatever a caller asked for. */
export const resolveSign = (key) => SIGN_ALIASES[key] || key;

export const SIGN_KEYS = Object.keys(SIGNS);

/** family -> [key]. Handy for building a question pool that isn't all discs. */
export const SIGNS_BY_FAMILY = SIGN_KEYS.reduce((acc, key) => {
  const { family } = SIGNS[key];
  (acc[family] ||= []).push(key);
  return acc;
}, {});

/* ---------------------------------------------------------------- component */

/**
 * <RoadSign sign="give-way" size={120} />
 *
 * @param sign   key into SIGNS
 * @param size   pixel width/height; the drawing is square
 * @param label  false (default) renders it silently — correct during the exam.
 *               true names it from SIGNS[sign].label. A string overrides.
 */
export function RoadSign({ sign, size = 96, className = '', style, label = false }) {
  const entry = SIGNS[resolveSign(sign)];

  if (!entry) {
    if (import.meta.env?.DEV) {
      console.warn(`RoadSign: no sign called "${sign}".`);
    }
    // Deliberately NOT null. Returning nothing left a question standing next to
    // an empty column with no hint that a sign was ever meant to be there —
    // which is indistinguishable from a rule-only question, so the content bug
    // survives playtesting. A visible box does not.
    return (
      <svg
        viewBox="0 0 100 100" width={size} height={size}
        className={`road-sign road-sign--missing ${className}`.trim()} style={style}
        role="img" aria-label={`missing sign: ${sign}`}
      >
        <rect x="5" y="5" width="90" height="90" rx="4" fill="#2b2b30" stroke={RED} strokeWidth="4" />
        <text x="50" y="50" fill={RED} fontSize="34" fontFamily={SIGN_FONT}
          textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    );
  }

  const name = label === true ? entry.label : label || null;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`road-sign ${className}`.trim()}
      style={style}
      role={name ? 'img' : undefined}
      aria-hidden={name ? undefined : 'true'}
      focusable="false"
    >
      {name && <title>{name}</title>}
      {entry.art}
    </svg>
  );
}

export default RoadSign;
