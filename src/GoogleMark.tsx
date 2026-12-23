import React from "react";
import { Platform } from "react-native";
import Svg, { Path } from "react-native-svg";

export default function GoogleMark() {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 48 48"
      {...(Platform.OS === "web"
        ? { "aria-hidden": true }
        : { accessibilityElementsHidden: true })}
    >
      <Path
        fill="#4285F4"
        d="M43.61 24.46c0-1.36-.12-2.67-.35-3.93H24v7.44h11a9.4 9.4 0 0 1-4.08 6.18v5.15h6.61c3.87-3.56 6.08-8.8 6.08-14.84Z"
      />
      <Path
        fill="#34A853"
        d="M24 44c5.51 0 10.13-1.83 13.53-4.7l-6.61-5.15c-1.83 1.23-4.17 1.96-6.92 1.96-5.33 0-9.85-3.6-11.46-8.44H5.71v5.31A20.44 20.44 0 0 0 24 44Z"
      />
      <Path
        fill="#FBBC05"
        d="M12.54 27.67A12.3 12.3 0 0 1 11.9 24c0-1.27.22-2.5.64-3.67v-5.31H5.71A20 20 0 0 0 3.56 24c0 3.23.77 6.29 2.15 8.98l6.83-5.31Z"
      />
      <Path
        fill="#EA4335"
        d="M24 11.89c3 0 5.7 1.03 7.83 3.05l5.87-5.87C34.14 5.75 29.51 4 24 4A20.44 20.44 0 0 0 5.71 15.02l6.83 5.31c1.61-4.84 6.13-8.44 11.46-8.44Z"
      />
    </Svg>
  );
}
