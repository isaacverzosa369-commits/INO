import {
  Easing,
  FadeInDown,
  FadeInRight,
  ReduceMotion,
} from "react-native-reanimated";

const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

export const pageEntrance = FadeInDown.duration(350)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.System);

export const formEntrance = FadeInRight.duration(350)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.System);
