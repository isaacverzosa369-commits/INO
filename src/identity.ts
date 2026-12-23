// One source for the product's icon across native and web branding.
export const appLogoSource = require("../assets/ino-logo.png");
export const appLogo: string =
  typeof appLogoSource === "string" ? appLogoSource : appLogoSource.uri;
