import("./typedef.js");
import { backrestType, assetType } from "./util.js";

export const config = {
  debug: false,
  cameraPosition: {
    x: 1100,
    y: 400,
    z: 500,
  },
  /**
   * settings for the initial build
   * @type {ImperialInputOptions}
   */
  defaultInput: {
    rearSeatWidth: 15,
    seatTaper: false,
    frontSeatWidth: 15,
    seatDepth: 20,
    frameDepthExtension: 2,
    rearSeatHeight: 14.5,
    frontSeatHeight: 18.5,
    frontAngle: 90,
    seatToFootrest: 16,
    footrestAngle: 5,
    footrestWidth: 12.5,
    backrestType: backrestType.MEDIUM,
    backrestHeight: 14.5,
    backrestAngle: 90,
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
      name: "caster",
      url: "gltf/caster-x.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "hinge",
      url: "gltf/back-hinge-x.glb",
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
