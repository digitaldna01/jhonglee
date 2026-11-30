/* The site's icons, from IBM Carbon — angular and spare, drawn beside IBM Plex
 * (the mono face here). Only the icons in use are copied in, so nothing is
 * installed and nothing unused ships. Each is a filled path on Carbon's 32 grid,
 * in the text's colour. 14px by default — beside 12px button text, Carbon's own
 * 16 weighs more than the words.
 *
 * Icons: @carbon/icons 11.92.0 — Copyright IBM Corp. — Apache License 2.0
 * https://github.com/carbon-design-system/carbon/tree/main/packages/icons
 */
const PATHS = {
  // play--filled--alt: one step, or play
  play: ["M7,28a1,1,0,0,1-1-1V5a1,1,0,0,1,1.4819-.8763l20,11a1,1,0,0,1,0,1.7525l-20,11A1.0005,1.0005,0,0,1,7,28Z"],
  // skip--forward--filled: jump ahead — to the end, or several steps at once
  skip: [
    "M28 4H30V28H28z",
    "M5,28a1,1,0,0,1-1-1V5a1,1,0,0,1,1.501-.8652l19,11a1,1,0,0,1,0,1.73l-19,11A.9975.9975,0,0,1,5,28Z",
  ],
  // pause--filled
  pause: [
    "M12,6H10A2,2,0,0,0,8,8V24a2,2,0,0,0,2,2h2a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2Z",
    "M22,6H20a2,2,0,0,0-2,2V24a2,2,0,0,0,2,2h2a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2Z",
  ],
  // renew: new data
  renew: [
    "M12,10H6.78A11,11,0,0,1,27,16h2A13,13,0,0,0,6,7.68V4H4v8h8Z",
    "M20,22h5.22A11,11,0,0,1,5,16H3a13,13,0,0,0,23,8.32V28h2V20H20Z",
  ],
};

export default function Icon({ name, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" className="shrink-0">
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
