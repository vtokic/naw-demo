import("./typedef.js");
import { backrestType } from "./util.js";

export const config = {
  /**
   * settings for the initial build
   * @type {ImperialInputOptions}
   */
  defaultInput: {
    rearSeatWidth: 15,
    seatTaper: false,
    frontSeatWidth: 15,
    seatDepth: 15,
    frameDepthExtension: 2,
    rearSeatHeight: 15,
    frontSeatHeight: 17,
    frontAngle: 80,
    seatToFootrest: 14,
    footrestAngle: 5,
    footrestWidth: 12.5,
    backrestType: backrestType.MEDIUM,
    backrestHeight: 14.5,
    backrestAngle: 100,
    centerOfGravity: 2.5,
    rearWheelSpacing: 1,
    rearWheelCamber: 2,
    rearWheelDiameter: 25,
  },
};
