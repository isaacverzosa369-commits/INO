import React, { Suspense, lazy, useEffect } from "react";
import { usePathname } from "expo-router";
import { appLogo } from "../src/identity";
import DownloadWebsite from "../src/DownloadWebsite";
const Workspace = lazy(() => import("../src/WorkspaceLayout"));
export default function WebLayout() {
  const path = usePathname();
  useEffect(() => {
    document
      .querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]')
      .forEach((link) => link.remove());
    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.type = "image/png";
    icon.href = appLogo;
    document.head.appendChild(icon);
  }, []);
  if (
    path === "/web" ||
    path.startsWith("/web/") ||
    path === "/auth/callback" ||
    path === "/settings"
  ) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: "100vh",
              background: "#06141B",
              color: "#CDD0CF",
              display: "grid",
              placeItems: "center",
            }}
          >
            Opening INO...
          </div>
        }
      >
        <Workspace />
      </Suspense>
    );
  }
  return <DownloadWebsite />;
}
