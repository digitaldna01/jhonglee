/* The site's icons, from IBM Carbon — angular and spare, drawn beside IBM Plex
 * (the mono face here). Only the icons in use are copied in, so nothing is
 * installed and nothing unused ships. Each is a filled path on Carbon's 32
 * grid; the key is Carbon's name with one dash, and the comment its file in
 * @carbon/icons/svg/32 when that differs. To add one, copy its path(s) here.
 *
 * Icons: @carbon/icons 11.92.0 — Copyright IBM Corp. — Apache License 2.0
 * https://github.com/carbon-design-system/carbon/tree/main/packages/icons
 */
export const PATHS = {
  // Actions
  // play--filled--alt: one step, or play
  "play": ["M7,28a1,1,0,0,1-1-1V5a1,1,0,0,1,1.4819-.8763l20,11a1,1,0,0,1,0,1.7525l-20,11A1.0005,1.0005,0,0,1,7,28Z"],
  // skip--forward--filled: jump ahead — to the end, or several at once
  "skip": [
    "M28 4H30V28H28z",
    "M5,28a1,1,0,0,1-1-1V5a1,1,0,0,1,1.501-.8652l19,11a1,1,0,0,1,0,1.73l-19,11A.9975.9975,0,0,1,5,28Z",
  ],
  // pause--filled
  "pause": [
    "M12,6H10A2,2,0,0,0,8,8V24a2,2,0,0,0,2,2h2a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2Z",
    "M22,6H20a2,2,0,0,0-2,2V24a2,2,0,0,0,2,2h2a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2Z",
  ],
  // new data
  "renew": [
    "M12,10H6.78A11,11,0,0,1,27,16h2A13,13,0,0,0,6,7.68V4H4v8h8Z",
    "M20,22h5.22A11,11,0,0,1,5,16H3a13,13,0,0,0,23,8.32V28h2V20H20Z",
  ],
  "search": ["M29,27.5859l-7.5521-7.5521a11.0177,11.0177,0,1,0-1.4141,1.4141L27.5859,29ZM4,13a9,9,0,1,1,9,9A9.01,9.01,0,0,1,4,13Z"],
  // send
  "arrow-up": ["M16 4 6 14 7.41 15.41 15 7.83 15 28 17 28 17 7.83 24.59 15.41 26 14 16 4z"],
  // Moving between
  // to an older post (a card or a WORK row takes the OnwardArrow in index.jsx)
  "arrow-right": ["M18 6 16.57 7.393 24.15 15 4 15 4 17 24.15 17 16.57 24.573 18 26 28 16 18 6z"],
  // back to a newer post
  "arrow-left": ["M14 26 15.41 24.59 7.83 17 28 17 28 15 7.83 15 15.41 7.41 14 6 4 16 14 26z"],
  // leaves for a linked page
  "arrow-up-right": ["M10 6 10 8 22.59 8 6 24.59 7.41 26 24 9.41 24 22 26 22 26 6 10 6z"],
  // back
  "chevron-left": ["M10 16 20 6 21.4 7.4 12.8 16 21.4 24.6 20 26z"],
  "chevron-right": ["M22 16 12 26 10.6 24.6 19.2 16 10.6 7.4 12 6z"],
  // opens a choice
  "chevron-down": ["M16 22 6 12 7.4 10.6 16 19.2 24.6 10.6 26 12z"],
  // The site
  // light theme
  "sun": [
    "M16,12a4,4,0,1,1-4,4,4.0045,4.0045,0,0,1,4-4m0-2a6,6,0,1,0,6,6,6,6,0,0,0-6-6Z",
    "M6.854 5.375H8.854V10.333H6.854z",
    "M2 15.005H7V17.005000000000003H2z",
    "M5.375 23.147H10.333V25.147H5.375z",
    "M15 25.005H17V30.005H15z",
    "M23.147 21.668H25.147V26.625999999999998H23.147z",
    "M25 15.005H30V17.005000000000003H25z",
    "M21.668 6.854H26.625999999999998V8.854H21.668z",
    "M15 2.005H17V7.005H15z",
  ],
  // dark theme
  "moon": ["M13.5025,5.4136A15.0755,15.0755,0,0,0,25.096,23.6082a11.1134,11.1134,0,0,1-7.9749,3.3893c-.1385,0-.2782.0051-.4178,0A11.0944,11.0944,0,0,1,13.5025,5.4136M14.98,3a1.0024,1.0024,0,0,0-.1746.0156A13.0959,13.0959,0,0,0,16.63,28.9973c.1641.006.3282,0,.4909,0a13.0724,13.0724,0,0,0,10.702-5.5556,1.0094,1.0094,0,0,0-.7833-1.5644A13.08,13.08,0,0,1,15.8892,4.38,1.0149,1.0149,0,0,0,14.98,3Z"],
  "menu": [
    "M4 6H28V8H4z",
    "M4 24H28V26H4z",
    "M4 12H28V14H4z",
    "M4 18H28V20H4z",
  ],
  "close": ["M17.4141 16 24 9.4141 22.5859 8 16 14.5859 9.4143 8 8 9.4141 14.5859 16 8 22.5859 9.4143 24 16 17.4141 22.5859 24 24 22.5859 17.4141 16z"],
  // grid view
  "grid": [
    "M12,4H6A2,2,0,0,0,4,6v6a2,2,0,0,0,2,2h6a2,2,0,0,0,2-2V6A2,2,0,0,0,12,4Zm0,8H6V6h6Z",
    "M26,4H20a2,2,0,0,0-2,2v6a2,2,0,0,0,2,2h6a2,2,0,0,0,2-2V6A2,2,0,0,0,26,4Zm0,8H20V6h6Z",
    "M12,18H6a2,2,0,0,0-2,2v6a2,2,0,0,0,2,2h6a2,2,0,0,0,2-2V20A2,2,0,0,0,12,18Zm0,8H6V20h6Z",
    "M26,18H20a2,2,0,0,0-2,2v6a2,2,0,0,0,2,2h6a2,2,0,0,0,2-2V20A2,2,0,0,0,26,18Zm0,8H20V20h6Z",
  ],
  // list view
  "list": [
    "M10 6H28V8H10z",
    "M10 24H28V26H10z",
    "M10 15H28V17H10z",
    "M4 15H6V17H4z",
    "M4 6H6V8H4z",
    "M4 24H6V26H4z",
  ],
};
