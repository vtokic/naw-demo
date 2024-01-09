import { in2mm } from "./util";

/**
 * types of `ImperialInputOptions.seatBackPostHeight`.
 * @readonly
 * @enum {Number}
 */
export const backrestType = {
  SHORT: 0,
  MEDIUM: 1,
  TALL: 2,
};
Object.freeze(backrestType);

/**
 * types of `ImperialInputOptions.seatBackPostHeight`.
 * @readonly
 * @enum {Number}
 */
export const tubeType = {
  THICK: in2mm(1.25),
  MEDIUM: in2mm(1),
  THIN: in2mm(0.75),
  BAR: in2mm(0.25),
};
Object.freeze(tubeType);

/**
 * Lengths of camber rizer tube
 * @readonly
 * @enum {Number}
 */
export const camberRiserType = {
  SHORT: in2mm(6.5),
  LONG: in2mm(9.5),
};
Object.freeze(camberRiserType);

/**
 * types of `ImperialInputOptions.seatType`.
 * @readonly
 * @enum {Boolean}
 */
export const seatType = {
  HARD: 0,
  SOFT: 1,
};
Object.freeze(seatType);

/**
 * types of `ImperialInputOptions.camberRiserClampType`.
 * @readonly
 * @enum {Boolean}
 */
export const camberRiserClampType = {
  NOGUARD: 0,
  GUARD: 1,
};
Object.freeze(camberRiserClampType);

/**
 * types of loadable asset types
 * @readonly
 * @enum {Number}
 */
export const assetType = {
  GLTF: 0,
  HDRI: 1,
  TEXTURE: 2,
  MATERIAL: 3,
};
Object.freeze(assetType);

/**
 * input groups for camera and highlight control
 * @readonly
 * @enum {Number}
 */
export const inputGroup = {
  ALL: 0,
  SEAT: 1,
  FRAME: 2,
  BACKREST: 3,
  FOOTREST: 4,
  WHEELS: 5,
  camberRiserClampType: 6,
  seatType: 7,
  rearSeatWidth: 8,
  seatTaper: 9,
  frontSeatWidth: 10,
  seatDepth: 11,
  frameDepthExtension: 12,
  rearSeatHeight: 13,
  frontSeatHeight: 14,
  frontAngle: 15,
  seatToFootrest: 16,
  footrestAngle: 17,
  footrestWidth: 18,
  backrestType: 19,
  backrestHeight: 20,
  backrestAngle: 21,
  centerOfGravity: 22,
  rearWheelSpacing: 23,
  rearWheelCamber: 24,
  rearWheelDiameter: 25,
};
Object.freeze(inputGroup);
