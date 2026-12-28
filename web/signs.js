// Original simplified road sign drawings for study tools.
// Shapes and colours follow the general North American sign conventions used in Ontario.
// These are simplified drawings made for this project, not copies of official artwork.
(function (root) {
  'use strict';
  const C = {
    red: '#c8102e', yellow: '#f6c700', orange: '#f58220', green: '#0a7a3d', blue: '#0b5cad',
    black: '#1b1b1b', white: '#ffffff', fyg: '#c8e04a', brown: '#6b4226', grey: '#6b7280'
  };
  const FONT = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
  const t = (x, y, s, size, fill, extra) =>
    '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '" text-anchor="middle" ' + FONT + (extra || '') + '>' + s + '</text>';
  const octagon = (fill, stroke) => {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      pts.push((60 + 56 * Math.cos(a)).toFixed(1) + ',' + (60 + 56 * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="4"' : '') + '/>';
  };
  const diamond = (fill) => '<polygon points="60,3 117,60 60,117 3,60" fill="' + fill + '" stroke="' + C.black + '" stroke-width="3" stroke-linejoin="round"/>';
  const pentagon = () => '<polygon points="60,4 116,44 116,116 4,116 4,44" fill="' + C.fyg + '" stroke="' + C.black + '" stroke-width="3" stroke-linejoin="round"/>';
  const square = (fill, stroke) => '<rect x="6" y="6" width="108" height="108" rx="6" fill="' + fill + '" stroke="' + (stroke || C.black) + '" stroke-width="3"/>';
  const rect = (fill, stroke) => '<rect x="22" y="4" width="76" height="112" rx="5" fill="' + fill + '" stroke="' + (stroke || C.black) + '" stroke-width="3"/>';
  const yieldTri = () => '<polygon points="6,8 114,8 60,114" fill="' + C.white + '" stroke="' + C.red + '" stroke-width="9" stroke-linejoin="round"/>';
  const prohibit = (inner) => '<circle cx="60" cy="60" r="52" fill="' + C.white + '" stroke="' + C.black + '" stroke-width="3"/>' + inner +
    '<circle cx="60" cy="60" r="44" fill="none" stroke="' + C.red + '" stroke-width="8"/>' +
    '<line x1="29" y1="29" x2="91" y2="91" stroke="' + C.red + '" stroke-width="8"/>';
  const permit = (inner) => '<circle cx="60" cy="60" r="52" fill="' + C.white + '" stroke="' + C.black + '" stroke-width="3"/>' +
    '<circle cx="60" cy="60" r="44" fill="none" stroke="' + C.green + '" stroke-width="8"/>' + inner;
  const arrowUp = (x, y, color, w) => '<path d="M' + x + ' ' + (y - 26) + ' L' + (x - 14) + ' ' + (y - 8) + ' L' + (x - 5) + ' ' + (y - 8) + ' L' + (x - 5) + ' ' + (y + 26) + ' L' + (x + 5) + ' ' + (y + 26) + ' L' + (x + 5) + ' ' + (y - 8) + ' L' + (x + 14) + ' ' + (y - 8) + ' Z" fill="' + color + '"' + (w ? '' : '') + '/>';
  const person = (x, y, s, color) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + color + '"><circle cx="0" cy="-16" r="6"/><path d="M-5 -8 L5 -8 L7 8 L3 8 L3 24 L-3 24 L-3 8 L-7 8 Z"/></g>';
  const car = (x, y, s, color) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + color + '"><path d="M-16 4 L-12 -6 L-6 -12 L8 -12 L14 -4 L16 4 L16 10 L-16 10 Z"/><circle cx="-9" cy="11" r="3.5" fill="' + C.yellow + '"/><circle cx="9" cy="11" r="3.5" fill="' + C.yellow + '"/></g>';

  const SIGNS = {
    stop: { name: 'Stop', group: 'Regulatory', draw: () => octagon(C.red) + '<polygon points="' + octPts(50) + '" fill="none" stroke="#fff" stroke-width="3"/>' + t(60, 71, 'STOP', 26, '#fff') },
    yield: { name: 'Yield', group: 'Regulatory', draw: () => yieldTri() + t(60, 42, 'YIELD', 18, C.red) },
    do_not_enter: { name: 'Do not enter', group: 'Regulatory', draw: () => square(C.white) + '<circle cx="60" cy="60" r="46" fill="' + C.red + '"/>' + '<rect x="26" y="52" width="68" height="16" fill="#fff"/>' },
    wrong_way: { name: 'Wrong way', group: 'Regulatory', draw: () => square(C.red, C.white) + t(60, 54, 'WRONG', 24, '#fff') + t(60, 84, 'WAY', 24, '#fff') },
    max_speed: { name: 'Maximum speed', group: 'Regulatory', draw: () => rect(C.white) + t(60, 30, 'MAXIMUM', 13, C.black) + t(60, 74, '50', 40, C.black) + t(60, 100, 'km/h', 14, C.black) },
    no_left_turn: { name: 'No left turn', group: 'Regulatory', draw: () => prohibit('<path d="M70 92 L70 58 Q70 44 56 44 L40 44" fill="none" stroke="' + C.black + '" stroke-width="8"/><polygon points="30,44 46,34 46,54" fill="' + C.black + '"/>') },
    no_right_turn: { name: 'No right turn', group: 'Regulatory', draw: () => prohibit('<path d="M50 92 L50 58 Q50 44 64 44 L80 44" fill="none" stroke="' + C.black + '" stroke-width="8"/><polygon points="90,44 74,34 74,54" fill="' + C.black + '"/>') },
    no_u_turn: { name: 'No U-turn', group: 'Regulatory', draw: () => prohibit('<path d="M74 90 L74 52 Q74 34 60 34 Q46 34 46 52 L46 70" fill="none" stroke="' + C.black + '" stroke-width="8"/><polygon points="46,84 36,66 56,66" fill="' + C.black + '"/>') },
    no_stopping: { name: 'No stopping', group: 'Regulatory', draw: () => prohibit(t(60, 70, 'S', 44, C.black)) },
    no_parking: { name: 'No parking', group: 'Regulatory', draw: () => prohibit(t(60, 76, 'P', 50, C.green)) },
    no_passing: { name: 'Do not pass', group: 'Regulatory', draw: () => prohibit(car(46, 58, 0.9, C.black) + car(74, 58, 0.9, C.black)) },
    no_bicycles: { name: 'No bicycles', group: 'Regulatory', draw: () => prohibit('<g fill="none" stroke="' + C.black + '" stroke-width="4"><circle cx="42" cy="70" r="11"/><circle cx="78" cy="70" r="11"/><path d="M42 70 L54 48 L70 48 L78 70 M54 48 L62 70 L42 70 M62 70 L70 48"/></g>') },
    no_pedestrians: { name: 'No pedestrians', group: 'Regulatory', draw: () => prohibit(person(60, 62, 1.25, C.black)) },
    one_way: { name: 'One way', group: 'Regulatory', draw: () => '<rect x="4" y="36" width="112" height="48" rx="4" fill="' + C.black + '"/>' + '<rect x="18" y="54" width="62" height="12" fill="#fff"/>' + '<polygon points="76,44 104,60 76,76" fill="#fff"/>' },
    keep_right: { name: 'Keep right', group: 'Regulatory', draw: () => square(C.white) + '<rect x="26" y="72" width="22" height="38" rx="3" fill="' + C.black + '"/>' + '<path d="M62 16 L62 62 L50 62 L76 92 L102 62 L90 62 L90 16 Z" fill="' + C.black + '"/>' },
    turn_right_only: { name: 'Right turn only', group: 'Regulatory', draw: () => square(C.white) + '<path d="M46 98 L46 62 Q46 46 62 46 L74 46" fill="none" stroke="' + C.black + '" stroke-width="10"/><polygon points="90,46 70,32 70,60" fill="' + C.black + '"/>' },
    two_way_left_turn: { name: 'Two-way left turn lane', group: 'Regulatory', draw: () => square(C.white) + '<path d="M46 106 L46 66 L34 66 L52 42 L70 66 L58 66 L58 106 Z" fill="' + C.black + '" transform="rotate(-90 52 74) translate(0 -14)"/>' + '<path d="M62 14 L62 54 L50 54 L68 78 L86 54 L74 54 L74 14 Z" fill="' + C.black + '" transform="rotate(90 68 46) translate(0 14)"/>' },
    left_turn_signal: { name: 'Left turn signal', group: 'Regulatory', draw: () => square(C.white) + '<path d="M72 98 L72 60 Q72 46 58 46 L48 46" fill="none" stroke="' + C.black + '" stroke-width="9"/><polygon points="32,46 50,34 50,58" fill="' + C.black + '"/>' + t(60, 30, '', 1, C.black) + '<circle cx="92" cy="92" r="12" fill="' + C.green + '"/>' },
    parking_permitted: { name: 'Parking permitted', group: 'Regulatory', draw: () => permit(t(60, 78, 'P', 52, C.green)) },
    school_zone_speed: { name: 'School zone speed limit when flashing', group: 'Regulatory', draw: () => pentagon() + t(60, 34, 'SCHOOL', 13, C.black) + t(60, 76, '40', 36, C.black) + t(60, 104, 'WHEN FLASHING', 10, C.black) + '<circle cx="60" cy="14" r="0" />' },
    accessible_parking: { name: 'Accessible parking', group: 'Regulatory', draw: () => square(C.blue, C.white) + '<g fill="#fff"><circle cx="56" cy="26" r="7"/><path d="M50 38 L62 38 L64 62 L80 62 L86 86 L94 86 L94 94 L79 94 L74 70 L54 70 Q48 70 48 62 Z"/></g><path d="M46 48 Q30 62 36 80 Q44 98 64 94 Q80 90 82 76" fill="none" stroke="#fff" stroke-width="6"/>' },
    hov_lane: { name: 'High occupancy vehicle lane', group: 'Regulatory', draw: () => rect(C.white) + '<polygon points="60,12 84,36 36,36" fill="' + C.black + '"/>' + t(60, 66, 'HOV', 20, C.black) + t(60, 90, '2+', 18, C.black) },
    stop_line_here: { name: 'Stop here on red signal', group: 'Regulatory', draw: () => rect(C.white) + t(60, 30, 'STOP', 16, C.black) + t(60, 50, 'HERE', 16, C.black) + t(60, 70, 'ON RED', 14, C.black) + t(60, 90, 'SIGNAL', 14, C.black) + '<path d="M60 96 L60 108 M50 102 L60 110 L70 102" stroke="' + C.black + '" stroke-width="4" fill="none"/>' },

    stop_ahead: { name: 'Stop sign ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g transform="translate(60 60) scale(0.42) translate(-60 -60)">' + octagon(C.red) + t(60, 70, 'STOP', 26, '#fff') + '</g>' },
    yield_ahead: { name: 'Yield sign ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g transform="translate(60 62) scale(0.42) translate(-60 -60)">' + yieldTri() + '</g>' },
    signal_ahead: { name: 'Traffic signals ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<rect x="46" y="26" width="28" height="68" rx="8" fill="' + C.black + '"/><circle cx="60" cy="40" r="8" fill="' + C.red + '"/><circle cx="60" cy="60" r="8" fill="' + C.yellow + '"/><circle cx="60" cy="80" r="8" fill="#2fbf5a"/>' },
    curve_right: { name: 'Curve to the right', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M50 92 L50 62 Q50 44 68 44 L74 44" fill="none" stroke="' + C.black + '" stroke-width="9"/><polygon points="88,44 70,32 70,56" fill="' + C.black + '"/>' },
    sharp_turn_left: { name: 'Sharp turn to the left', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M72 94 L72 56 L50 56" fill="none" stroke="' + C.black + '" stroke-width="9"/><polygon points="34,56 52,44 52,68" fill="' + C.black + '"/>' },
    winding_road: { name: 'Winding road', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M60 96 C40 84 80 74 60 62 C40 50 80 42 60 28" fill="none" stroke="' + C.black + '" stroke-width="8"/><polygon points="60,18 50,32 70,32" fill="' + C.black + '"/>' },
    slippery: { name: 'Slippery when wet', group: 'Warning', draw: () => diamond(C.yellow) + car(60, 46, 1.1, C.black) + '<path d="M36 80 q8 -8 16 0 t16 0 t16 0" fill="none" stroke="' + C.black + '" stroke-width="4"/><path d="M40 92 q8 -8 16 0 t16 0" fill="none" stroke="' + C.black + '" stroke-width="4"/>' },
    merge: { name: 'Merging traffic', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M54 96 L54 30" stroke="' + C.black + '" stroke-width="8"/><polygon points="54,18 44,34 64,34" fill="' + C.black + '"/><path d="M86 90 Q84 60 64 52" fill="none" stroke="' + C.black + '" stroke-width="7"/>' },
    divided_begins: { name: 'Divided highway begins', group: 'Warning', draw: () => diamond(C.yellow) + '<rect x="55" y="40" width="10" height="40" rx="4" fill="' + C.black + '"/>' + '<path d="M42 96 L42 84 Q42 70 32 62 L32 40" fill="none" stroke="' + C.black + '" stroke-width="6"/><polygon points="32,28 24,42 40,42" fill="' + C.black + '"/>' + '<path d="M78 24 L78 36 Q78 50 88 58 L88 80" fill="none" stroke="' + C.black + '" stroke-width="6"/><polygon points="88,92 80,78 96,78" fill="' + C.black + '"/>' },
    divided_ends: { name: 'Divided highway ends', group: 'Warning', draw: () => diamond(C.yellow) + '<rect x="55" y="40" width="10" height="40" rx="4" fill="' + C.black + '"/>' + '<path d="M42 24 L42 36 Q42 50 32 58 L32 80" fill="none" stroke="' + C.black + '" stroke-width="6"/><polygon points="32,92 24,78 40,78" fill="' + C.black + '"/>' + '<path d="M78 96 L78 84 Q78 70 88 62 L88 40" fill="none" stroke="' + C.black + '" stroke-width="6"/><polygon points="88,28 80,42 96,42" fill="' + C.black + '"/>' },
    two_way: { name: 'Two-way traffic', group: 'Warning', draw: () => diamond(C.yellow) + arrowUp(46, 60, C.black) + '<g transform="rotate(180 74 60)">' + arrowUp(74, 60, C.black) + '</g>' },
    lane_ends: { name: 'Right lane ends', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M46 96 L46 24" stroke="' + C.black + '" stroke-width="7"/><path d="M76 96 L76 70 Q76 54 56 46" fill="none" stroke="' + C.black + '" stroke-width="7"/>' },
    narrow_bridge: { name: 'Narrow bridge', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M44 24 L44 44 Q44 56 52 60 L52 96 M76 24 L76 44 Q76 56 68 60 L68 96" fill="none" stroke="' + C.black + '" stroke-width="6"/>' },
    road_narrows: { name: 'Road narrows', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M40 96 L40 70 L50 56 L50 24 M80 96 L80 70 L70 56 L70 24" fill="none" stroke="' + C.black + '" stroke-width="6"/>' },
    hill: { name: 'Steep hill', group: 'Warning', draw: () => diamond(C.yellow) + '<polygon points="26,84 94,84 94,44" fill="' + C.black + '"/>' + car(58, 62, 0.8, C.yellow) },
    bump: { name: 'Bump', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M24 76 L44 76 Q60 40 76 76 L96 76" fill="none" stroke="' + C.black + '" stroke-width="7"/>' },
    deer: { name: 'Deer crossing', group: 'Warning', draw: () => diamond(C.yellow) + '<g fill="' + C.black + '"><ellipse cx="58" cy="66" rx="20" ry="10"/><path d="M72 62 L80 40 L86 42 L80 64 Z"/><circle cx="86" cy="38" r="5"/><path d="M84 32 L80 22 M88 32 L94 22" stroke="' + C.black + '" stroke-width="3"/><path d="M44 74 L40 94 M52 76 L52 94 M66 76 L68 94 M74 72 L80 92" stroke="' + C.black + '" stroke-width="4"/></g>' },
    pedestrian_ahead: { name: 'Pedestrian crossing ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g fill="' + C.black + '"><circle cx="60" cy="34" r="6"/><path d="M54 42 L66 42 L70 60 L65 60 L72 84 L65 86 L59 66 L55 86 L48 84 L52 60 L49 60 Z"/></g><path d="M34 94 L86 94 M40 88 L80 88" stroke="' + C.black + '" stroke-width="4"/>' },
    bicycle_ahead: { name: 'Bicycle crossing ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g fill="none" stroke="' + C.black + '" stroke-width="4"><circle cx="42" cy="72" r="12"/><circle cx="78" cy="72" r="12"/><path d="M42 72 L54 50 L70 50 L78 72 M54 50 L62 72 L42 72 M62 72 L70 50 M66 44 L76 44"/></g>' },
    roundabout_ahead: { name: 'Roundabout ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g fill="none" stroke="' + C.black + '" stroke-width="6"><path d="M60 34 A26 26 0 0 1 86 60"/><path d="M86 60 A26 26 0 0 1 60 86"/><path d="M60 86 A26 26 0 0 1 34 60"/><path d="M34 60 A26 26 0 0 1 60 34"/></g><polygon points="90,60 78,50 80,66" fill="' + C.black + '"/><polygon points="60,90 50,78 66,80" fill="' + C.black + '"/><polygon points="30,60 42,70 40,54" fill="' + C.black + '"/>' },
    hidden_intersection: { name: 'Concealed intersection ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M60 26 L60 94 M30 66 L90 66" stroke="' + C.black + '" stroke-width="8"/><path d="M30 66 L44 66" stroke="' + C.yellow + '" stroke-width="8" stroke-dasharray="4 4"/>' },
    railway_ahead: { name: 'Railway crossing ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M36 36 L84 84 M84 36 L36 84" stroke="' + C.black + '" stroke-width="8"/><path d="M44 60 L76 60" stroke="' + C.black + '" stroke-width="0"/>' + t(44, 66, 'R', 16, C.black) + t(76, 66, 'R', 16, C.black) },
    falling_rock: { name: 'Falling rock', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M30 92 L52 30 L60 92 Z" fill="' + C.black + '"/><polygon points="70,60 80,56 86,66 78,74" fill="' + C.black + '"/><polygon points="76,80 86,78 90,88 80,92" fill="' + C.black + '"/>' },
    truck_entrance: { name: 'Truck entrance ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g fill="' + C.black + '"><rect x="30" y="50" width="36" height="24"/><path d="M66 56 L80 56 L88 66 L88 74 L66 74 Z"/><circle cx="42" cy="78" r="6"/><circle cx="78" cy="78" r="6"/></g>' },
    school_bus_stop_ahead: { name: 'School bus stop ahead', group: 'Warning', draw: () => diamond(C.yellow) + '<g fill="' + C.black + '"><rect x="30" y="48" width="60" height="28" rx="4"/><rect x="36" y="54" width="12" height="10" fill="' + C.yellow + '"/><rect x="52" y="54" width="12" height="10" fill="' + C.yellow + '"/><rect x="68" y="54" width="14" height="10" fill="' + C.yellow + '"/><circle cx="42" cy="80" r="6"/><circle cx="78" cy="80" r="6"/></g>' },
    checkerboard: { name: 'Road ends (checkerboard)', group: 'Warning', draw: () => { let s = '<rect x="8" y="30" width="104" height="60" fill="#fff" stroke="' + C.black + '" stroke-width="3"/>'; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if ((r + c) % 2 === 0) s += '<rect x="' + (10 + c * 16.7) + '" y="' + (32 + r * 18.7) + '" width="16.7" height="18.7" fill="' + C.black + '"/>'; return s; } },
    low_clearance: { name: 'Low clearance', group: 'Warning', draw: () => diamond(C.yellow) + '<path d="M30 34 L90 34 M30 86 L90 86" stroke="' + C.black + '" stroke-width="6"/>' + t(60, 68, '3.9 m', 20, C.black) + '<path d="M60 40 L54 48 L66 48 Z M60 80 L54 72 L66 72 Z" fill="' + C.black + '"/>' },

    school_crossing: { name: 'School crossing', group: 'School', draw: () => pentagon() + '<g fill="' + C.black + '"><circle cx="47" cy="38" r="6"/><path d="M41 46 L53 46 L57 64 L52 64 L54 90 L48 90 L46 68 L44 90 L38 90 L41 64 L37 64 Z"/><circle cx="73" cy="46" r="5"/><path d="M68 53 L78 53 L82 68 L78 68 L79 90 L74 90 L72 72 L71 90 L66 90 L67 68 L64 68 Z"/></g>' },
    school_zone: { name: 'School zone ahead', group: 'School', draw: () => pentagon() + '<g fill="' + C.black + '"><circle cx="47" cy="38" r="6"/><path d="M41 46 L53 46 L57 64 L52 64 L54 90 L48 90 L46 68 L44 90 L38 90 L41 64 L37 64 Z"/><circle cx="73" cy="46" r="5"/><path d="M68 53 L78 53 L82 68 L78 68 L79 90 L74 90 L72 72 L71 90 L66 90 L67 68 L64 68 Z"/></g>' + '<rect x="22" y="92" width="76" height="20" rx="2" fill="' + C.fyg + '" stroke="' + C.black + '" stroke-width="3"/>' + t(60, 107, 'AHEAD', 14, C.black) },

    railway_crossing: { name: 'Railway crossing', group: 'Railway', draw: () => '<rect x="55" y="56" width="10" height="62" fill="#8a8f98"/>' + '<g transform="rotate(45 60 50)"><rect x="2" y="39" width="116" height="22" rx="3" fill="#fff" stroke="' + C.red + '" stroke-width="4"/></g><g transform="rotate(-45 60 50)"><rect x="2" y="39" width="116" height="22" rx="3" fill="#fff" stroke="' + C.red + '" stroke-width="4"/></g>' + '<circle cx="60" cy="50" r="15" fill="#fff"/>' + t(60, 56, 'RXR', 11, C.black) },

    construction_ahead: { name: 'Construction ahead', group: 'Temporary', draw: () => diamond(C.orange) + '<g fill="' + C.black + '"><circle cx="62" cy="36" r="6"/><path d="M56 44 L68 44 L70 66 L54 66 Z"/><path d="M56 66 L52 92 L60 92 L62 72 L66 92 L74 92 L68 66 Z"/><path d="M68 50 L84 70" stroke="' + C.black + '" stroke-width="4"/></g>' },
    detour: { name: 'Detour', group: 'Temporary', draw: () => diamond(C.orange) + '<path d="M40 90 L40 66 L70 66 L70 50" fill="none" stroke="' + C.black + '" stroke-width="8"/><polygon points="70,34 58,52 82,52" fill="' + C.black + '"/>' + t(60, 30, '', 1, C.black) },
    flagger_ahead: { name: 'Traffic control person ahead', group: 'Temporary', draw: () => diamond(C.orange) + person(52, 60, 1.2, C.black) + '<path d="M60 52 L86 40" stroke="' + C.black + '" stroke-width="4"/><polygon points="78,30 96,26 92,46" fill="' + C.red + '"/>' },
    lane_closed: { name: 'Right lane closed ahead', group: 'Temporary', draw: () => diamond(C.orange) + '<path d="M44 96 L44 24" stroke="' + C.black + '" stroke-width="7"/><path d="M76 96 L76 70 Q76 54 56 46" fill="none" stroke="' + C.black + '" stroke-width="7"/>' },
    survey_crew: { name: 'Survey crew ahead', group: 'Temporary', draw: () => diamond(C.orange) + person(60, 56, 1.1, C.black) + '<path d="M60 70 L46 96 M60 70 L74 96 M60 70 L60 96" stroke="' + C.black + '" stroke-width="3"/>' },

    hospital: { name: 'Hospital', group: 'Information', draw: () => square(C.blue, C.white) + t(60, 84, 'H', 70, '#fff') },
    gas: { name: 'Fuel services', group: 'Information', draw: () => square(C.blue, C.white) + '<g fill="#fff"><rect x="36" y="30" width="32" height="62" rx="3"/><rect x="42" y="36" width="20" height="16" fill="' + C.blue + '"/><path d="M68 44 L80 44 L84 52 L84 80 Q84 88 76 86" fill="none" stroke="#fff" stroke-width="5"/></g>' },
    info_centre: { name: 'Tourist information', group: 'Information', draw: () => square(C.blue, C.white) + t(60, 86, 'i', 76, '#fff', ' font-style="italic"') },
    airport: { name: 'Airport', group: 'Information', draw: () => square(C.blue, C.white) + '<path d="M60 22 L66 50 L96 66 L96 74 L66 66 L64 86 L74 94 L74 100 L60 96 L46 100 L46 94 L56 86 L54 66 L24 74 L24 66 L54 50 Z" fill="#fff"/>' },
    highway_marker: { name: 'Highway route marker', group: 'Information', draw: () => '<path d="M60 6 L104 22 L104 70 Q104 100 60 114 Q16 100 16 70 L16 22 Z" fill="#fff" stroke="' + C.black + '" stroke-width="4"/>' + '<path d="M22 26 L98 26 L98 40 L22 40 Z" fill="' + C.red + '"/>' + t(60, 86, '7', 48, C.black) },

    slow_moving: { name: 'Slow-moving vehicle', group: 'Other', draw: () => '<polygon points="60,6 114,110 6,110" fill="' + C.orange + '" stroke="' + C.red + '" stroke-width="8" stroke-linejoin="round"/>' },
  };

  function octPts(r) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + i * Math.PI / 4;
      pts.push((60 + r * Math.cos(a)).toFixed(1) + ',' + (60 + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }

  function signSvg(id, size) {
    const s = SIGNS[id];
    if (!s) return '';
    const px = size || 120;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + px + '" height="' + px + '" role="img" aria-label="Road sign drawing">' + s.draw() + '</svg>';
  }
  const api = { SIGNS, signSvg, signIds: () => Object.keys(SIGNS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.G1Signs = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
