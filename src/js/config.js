import("./typedef.js");
import { backrestType, assetType } from "./util.js";

export const config = {
  debug: true,
  cameraPosition: {
    x: 1000,
    y: 500,
    z: 1000,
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
    rearSeatHeight: 14.5,
    frontSeatHeight: 18.5,
    frontAngle: 80,
    seatToFootrest: 16,
    footrestAngle: 5,
    footrestWidth: 12.5,
    backrestType: backrestType.MEDIUM,
    backrestHeight: 14.5,
    backrestAngle: 95,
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
      url: "gltf/mainframe-segment-trimmed.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "coaster",
      url: "gltf/coaster.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "hinge",
      url: "gltf/back-hinge.glb",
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
      name: "surface_imperfections_roughness",
      url: "textures/surface_imperfections_roughness.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "surface_imperfections_normals",
      url: "textures/surface_imperfections_normals.png",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "surf_imp_R",
      url: "textures/surf_imp_02.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "surf_imp_N",
      url: "textures/surf_imp_02.png",
      type: assetType.TEXTURE,
      options: {},
    },
  ],
};
