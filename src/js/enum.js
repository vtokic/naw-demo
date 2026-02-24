import {in2mm} from "./util";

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
 * frame type.
 * @readonly
 * @enum {Number}
 */
export const frameType = {
  SQUARE: 0,
  VTAPER: 1,
  YTAPER: 2,
};
Object.freeze(frameType);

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
  METAL: 2,
};
Object.freeze(seatType);

/**
 * types of `ImperialInputOptions.casterType`.
 * @readonly
 * @enum {Number}
 */
export const casterType = {
  STANDARD: 0,
  FROG: 1,
  OFFROAD: 2,
};
Object.freeze(casterType);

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
 * types of `ImperialInputOptions.lapstacker`.
 * @readonly
 * @enum {Boolean}
 */
export const lapstacker = {
  NO: 0,
  YES: 1,
};
Object.freeze(lapstacker);

/**
 * types of `ImperialInputOptions.antitippers`.
 * @readonly
 * @enum {Boolean}
 */
export const antitippers = {
  NO: 0,
  YES: 1,
};
Object.freeze(antitippers);

/**
 * types of `ImperialInputOptions.flipUpHandles`.
 * @readonly
 * @enum {Boolean}
 */
export const flipUpHandles = {
  NO: 0,
  YES: 1,
};
Object.freeze(flipUpHandles);

/**
 * types of `ImperialInputOptions.poweredAxle`.
 * @readonly
 * @enum {Boolean}
 */
export const poweredAxle = {
  NO: 0,
  YES: 1,
};
Object.freeze(poweredAxle);

/**
 * types of `ImperialInputOptions.handrimType`.
 * @readonly
 * @enum {Boolean}
 */
export const handrimType = {
  ROUND: 0,
  OBLONG: 1,
};
Object.freeze(handrimType);

/**
 * types of `ImperialInputOptions.footrestType`.
 * @readonly
 * @enum {Boolean}
 */
export const footrestType = {
  PLATE: 0,
  OPENLOOP: 1,
};
Object.freeze(footrestType);

/**
 * types of `ImperialInputOptions.seatPillow`.
 * @readonly
 * @enum {Boolean}
 */
export const seatPillow = {
  NO: 0,
  YES: 1,
};
Object.freeze(seatPillow);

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
  DRACO: 4,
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
  frameType: 26,
  frameTaper: 27,
  frontFrameWidth: 28,
};
Object.freeze(inputGroup);

/**
 * input groups for camera and highlight control
 * @readonly
 * @enum {Number}
 */
export const paintGroup = {
  FRAMES: 0,
  PLATES: 1,
  RIMS: 2,
};

Object.freeze(paintGroup);

/**
 * input materials
 * @readonly
 * @enum {Number}
 */
export const inputMaterial = {
  ANODIZED: 0,
  POWDER: 1,
  OTHER: 2,
};

Object.freeze(paintGroup);

/**
 * input colors
 * @readonly
 * @enum {Number}
 */
export const inputColor = {
  FRAMES: 0,
  PLATES: 1,
  RIMS: 2,
};

Object.freeze(inputColor);

/**
 * colors
 * @readonly
 * @enum {Number}
 */
export const color = {
  // HELPER_ACTIVE: 0x49c7fd,
  HELPER_ACTIVE: 0x3a8edc,
  HELPER_INACTIVE: 0x3a8edc,
  ANODIZED_BLACK: 0x000000,
  ANODIZED_RED: 0xcc0000,
  ANODIZED_BURGUNDY: 0x991122,
  ANODIZED_PURPLE: 0x8800cc,
  TOMIC_BLACK: 0x997744,
  ALUMINUM: 0xa8a4a6,
  ZINK: 0x99a4a6,
  RUBBER: 0x111111,
  FABRIC_BLACK: 0x111111,
  FABRIC_GRAY: 0x555555,
  PLASTIC_BLACK: 0x111111,
  NYLON: 0xeeeeee,
  POWDER_BLACK: 0x000000,
  POWDER_PEARL: 0xffffff,
  POWDER_RED: 0xcc0000,
  POWDER_ORANGE: 0xff5500,
  POWDER_GREEN: 0x8ca374,
  // POWDER_BLUE: 0x55b4d3,
  POWDER_BLUE: 0x44bbff,
  POWDER_PINK: 0xff6f9f,
  POWDER_PURPLE: 0x301699,
  WOOD_NATURAL: 0xdcae5b,
  WOOD_STRIP: 0x966636,
  WOOD_RED: 0xeb4548,
  WOOD_RED_STRIP: 0xe72126,
  WOOD_GREEN: 0x65c342,
  WOOD_GREEN_STRIP: 0x59b138,
  WOOD_BLUE: 0x1aa0eb,
  WOOD_BLUE_STRIP: 0x1397dd,
  WOOD_BLACK: 0x222222,
  WOOD_BLACK_STRIP: 0x111111,
  SILLOUETTE: 0xbbbbbb,
  PLANE_SHADOW: 0xb0b0b0,
};

Object.freeze(color);
