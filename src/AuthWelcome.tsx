import React from "react";
import MobileWelcome from "./MobileWelcome";
import { Theme } from "./ui";
export default function AuthWelcome({
  onContinue,
}: {
  t: Theme;
  onContinue: () => void;
}) {
  return <MobileWelcome onContinue={onContinue} />;
}
