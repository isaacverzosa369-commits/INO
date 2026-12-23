import { Platform } from "react-native";
import { fontAssets } from "./typography";
let cached: Promise<string> | undefined;
async function fontData(
  source: string | number | { uri: string },
): Promise<string> {
  if (Platform.OS === "web") {
    const uri =
      typeof source === "string"
        ? source
        : typeof source === "object"
          ? source.uri
          : "";
    const response = await fetch(uri);
    if (!response.ok)
      throw new Error("Could not load the report font. Please retry.");
    const blob = await response.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () =>
        reject(new Error("Could not read the report font."));
      reader.readAsDataURL(blob);
    });
  }
  const { Asset } = await import("expo-asset");
  const { File } = await import("expo-file-system");
  const asset = await Asset.fromModule(
    typeof source === "object" ? source.uri : source,
  ).downloadAsync();
  if (!asset.localUri)
    throw new Error("Could not load the report font. Please retry.");
  return "data:font/ttf;base64," + (await new File(asset.localUri).base64());
}
export function reportFontCss() {
  if (!cached)
    cached = Promise.all([
      fontData(fontAssets.DMSans_400Regular),
      fontData(fontAssets.DMSans_600SemiBold),
    ])
      .then((fonts) =>
        fonts
          .map(
            (data, i) =>
              '@font-face{font-family:"DM Sans";src:url("' +
              data +
              '") format("truetype");font-weight:' +
              (i ? 600 : 400) +
              ";font-style:normal}",
          )
          .join("\n"),
      )
      .catch((e) => {
        cached = undefined;
        throw e;
      });
  return cached;
}
