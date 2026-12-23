export const fontAssets = {
  DMSans_400Regular: require("@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf"),
  DMSans_500Medium: require("@expo-google-fonts/dm-sans/500Medium/DMSans_500Medium.ttf"),
  DMSans_600SemiBold: require("@expo-google-fonts/dm-sans/600SemiBold/DMSans_600SemiBold.ttf"),
};
const uri = (source: string | { uri: string } | number) =>
  typeof source === "string"
    ? source
    : typeof source === "object"
      ? source.uri
      : "";
export const fontFacesCss = Object.values(fontAssets)
  .map(
    (source, i) =>
      '@font-face{font-family:"DM Sans";src:url("' +
      uri(source) +
      '") format("truetype");font-weight:' +
      [400, 500, 600][i] +
      ";font-style:normal;font-display:swap}",
  )
  .join("\n");
