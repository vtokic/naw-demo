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
 * types of `ImperialInputOptions.seatType`.
 * @readonly
 * @enum {Boolean}
 */
export const seatType = {
  HARD: false,
  SOFT: true,
};
Object.freeze(seatType);

/**
 * types of `ImperialInputOptions.camberRiserType`.
 * @readonly
 * @enum {Boolean}
 */
export const camberRiserType = {
  NOGUARD: false,
  GUARD: true,
};
Object.freeze(camberRiserType);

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
