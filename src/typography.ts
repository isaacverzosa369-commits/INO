export const fontAssets = {
  DMSans_400Regular: require("@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf"),
};
const uri = (source: string | { uri: string } | number) =>
  typeof source === "string"
    ? source
    : typeof source === "object"
      ? source.uri
      : "";
export const fontFacesCss = Object.values(fontAssets)
  .map(
    (source) =>
      '@font-face{font-family:"DM Sans";src:url("' +
      uri(source) +
      '") format("truetype");font-weight:' +
      400 +
      ";font-style:normal;font-display:swap}",
  )
  .join("\n");
