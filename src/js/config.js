import("./typedef.js");
import { backrestType, assetType, seatType, camberRiserType } from "./enum.js";

export const config = {
  debug: true,
  startWithHelpers: false,
  splineNodeHelpers: true,
  splineHelper: true,
  loudAsserts: true,
  cameraPosition: {
    x: 1300,
    y: 520,
    z: -130,
  },
  /**
   * settings for the initial build
   * @type {ImperialInputOptions}
   */
  defaultInput: {
    camberRiserType: camberRiserType.GUARD,
    seatType: seatType.SOFT,
    rearSeatWidth: 17,
    seatTaper: true,
    frontSeatWidth: 15.5,
    seatDepth: 14,
    frameDepthExtension: 2,
    rearSeatHeight: 16,
    frontSeatHeight: 18,
    frontAngle: 85,
    seatToFootrest: 16,
    footrestAngle: 5,
    footrestWidth: 12.5,
    backrestType: backrestType.SHORT,
    backrestHeight: 14.5,
    backrestAngle: 110,
    centerOfGravity: 2.5,
    rearWheelSpacing: 1,
    rearWheelCamber: 2,
    rearWheelDiameter: 25,
  },
  /**
   * Assets that need to be loaded before setting up the scene
   * @type {assetConfig[]}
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
      name: "riser",
      url: "gltf/riser.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "riser_guard",
      url: "gltf/riser_guard.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "endcap",
      url: "gltf/endcap.glb",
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
