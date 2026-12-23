import { createContext, useContext } from "react";

export const ButtonSoundContext = createContext<() => void>(() => {});
export const useButtonSound = () => useContext(ButtonSoundContext);
