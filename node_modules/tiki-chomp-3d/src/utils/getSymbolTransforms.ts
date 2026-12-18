import { Quaternion } from "@babylonjs/core/Maths/math.vector";
import { Tools } from "@babylonjs/core/Misc/tools";

const initialRotationQuaternion = Quaternion.FromEulerAngles(
  Tools.ToRadians(0),
  Tools.ToRadians(0),
  Tools.ToRadians(0),
);

export const getSymbolRotationQuaterion = (clone = false): Quaternion => {
  return clone ? initialRotationQuaternion.clone() : initialRotationQuaternion;
};
