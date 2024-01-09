import("./typedef.js");
import { inputGroup } from "./enum.js";
import Parameter from "./modules/Parameter.js";
import RearSeatWidthParameter from "./parameters/RearSeatWidthParameter.js";

export const parameters = {
  [inputGroup.rearSeatWidth]: new RearSeatWidthParameter(),
  [inputGroup.seatTaper]: {
    min: 0,
    max: 1.5,
    step: 0.25,
    default: 0,
    dependents: ["rearSeatWidth", "frontSeatWidth"],
    dependencies: ["rearSeatWidth", "frontSeatWidth"],
  },
  [inputGroup.frontSeatWidth]: {
    min: 0,
    max: 1.5,
    step: 0.25,
    default: 18,
    dependents: ["seatTaper"],
    dependencies: ["seatTaper"],
  },
  [inputGroup.seatDepth]: {},
  [inputGroup.frameDepthExtension]: {},
  [inputGroup.rearSeatHeight]: {},
  [inputGroup.frontSeatHeight]: {},
  [inputGroup.frontAngle]: {},
  [inputGroup.camberRiserClampType]: {},
  [inputGroup.seatType]: {},
  [inputGroup.seatToFootrest]: {},
  [inputGroup.footrestAngle]: {},
  [inputGroup.footrestWidth]: {},
  [inputGroup.backrestType]: {},
  [inputGroup.backrestHeight]: {},
  [inputGroup.backrestAngle]: {},
  [inputGroup.centerOfGravity]: {},
  [inputGroup.rearWheelSpacing]: {},
  [inputGroup.rearWheelCamber]: {},
  [inputGroup.rearWheelDiameter]: {},
};
