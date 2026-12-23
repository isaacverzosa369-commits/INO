// Expo disables document scrolling for native-style ScrollViews. These two
// document pages use normal HTML flow and need the browser's scrollbar instead.
export const documentScrollCss = `
html:has(.download-site), html:has(.web-welcome) {
  height: auto;
  overflow-y: auto;
}
body:has(.download-site), body:has(.web-welcome) {
  height: auto;
  min-height: 100svh;
  overflow: visible;
}
#root:has(.download-site), #root:has(.web-welcome) {
  height: auto;
  min-height: 100svh;
}
`;
