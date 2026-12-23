// Each pose belongs to the same INO character.
export const mascotSources = {
  clipboard: require("../assets/ino-mascot-clipboard.png"),
  notebook: require("../assets/ino-mascot-notebook.png"),
  welcome: require("../assets/ino-mascot-wave.png"),
};
const uri = (asset: string | { uri: string }) =>
  typeof asset === "string" ? asset : asset.uri;
export const mascots = {
  clipboard: uri(mascotSources.clipboard),
  notebook: uri(mascotSources.notebook),
  welcome: uri(mascotSources.welcome),
};
