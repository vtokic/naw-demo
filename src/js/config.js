import("./typedef.js");
import { backrestType, assetType } from "./util.js";

export const config = {
  debug: true,
  cameraPosition: {
    x: 500,
    y: 200,
    z: -500,
  },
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
    frontAngle: 90,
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
  /**
   * Assets that need to be loaded before setting up the scene
   * @type {Array<assetConfig>}
   */
  assets: [
    {
      name: "mainframe",
      url: "gltf/mainframe-attachment_holes-decorator.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "environment",
      url: "hdr/wrestling_gym_1k.hdr",
      type: assetType.HDRI,
      options: {},
    },
    {
      name: "surface_imperfections",
      url: "textures/surf_imp_02.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
  ],
};
