import("./typedef.js");
import * as THREE from "three";
import { backrestType, assetType, seatType, camberRiserClampType, inputGroup } from "./enum.js";

export const config = {
  debug: true,
  startWithHelpers: false,
  splineNodeHelpers: true,
  splineHelper: true,
  loudAsserts: false,
  /**
   * settings for the initial build
   * @type {ImperialInputOptions}
   */
  defaultInput: {
    camberRiserClampType: camberRiserClampType.GUARD,
    seatType: seatType.HARD,
    rearSeatWidth: 18,
    seatTaper: true,
    frontSeatWidth: 12,
    seatDepth: 16,
    frameDepthExtension: 3,
    rearSeatHeight: 17,
    frontSeatHeight: 18,
    frontAngle: 85,
    seatToFootrest: 16,
    footrestAngle: 10,
    footrestWidth: 12.5,
    backrestType: backrestType.SHORT,
    backrestHeight: 14.5,
    backrestAngle: 90,
    centerOfGravity: 0,
    rearWheelSpacing: 0.5,
    rearWheelCamber: 4,
    rearWheelDiameter: 24,
  },
  cameraPositions: {
    [inputGroup.ALL]: {
      camera: new THREE.Vector3(-1400, 700, 1400),
      target: new THREE.Vector3(0, -50, 254),
    },
    [inputGroup.SEAT]: {
      camera: new THREE.Vector3(5, 1250, 900),
      target: new THREE.Vector3(10, 30, 230),
    },
    [inputGroup.FRAME]: {
      camera: new THREE.Vector3(-1390, -20, 260),
      target: new THREE.Vector3(-250, -70, 250),
    },
    [inputGroup.BACKREST]: {
      camera: new THREE.Vector3(-500, 510, 570),
      target: new THREE.Vector3(70, 210, -100),
    },
    [inputGroup.FOOTREST]: {
      camera: new THREE.Vector3(-960, -110, 1010),
      target: new THREE.Vector3(260, -140, 320),
    },
    [inputGroup.WHEELS]: {
      camera: new THREE.Vector3(-1120, 10, 250),
      target: new THREE.Vector3(230, -170, -60),
    },
  },
  /**
   * Assets that need to be loaded before setting up the scene
   * @type {assetConfig[]}
   */
  assets: [
    {
      name: "backrest",
      url: "gltf/backrest.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "backrest_clamp",
      url: "gltf/backrest_clamp.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "camber",
      url: "gltf/camber.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "cambertubeclamp",
      url: "gltf/cambertubeclamp.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "caster",
      url: "gltf/caster.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "clothesguard",
      url: "gltf/clothesguard.glb",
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
      name: "footrest",
      url: "gltf/footrest.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "hinge",
      url: "gltf/hinge.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "mainframe",
      url: "gltf/mainframe.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "riserclamp_clean",
      url: "gltf/riserclamp_clean.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "riserclamp_guard",
      url: "gltf/riserclamp_mount.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "tubeclamp",
      url: "gltf/tubeclamp.glb",
      type: assetType.GLTF,
      options: {},
    },
    {
      name: "wheel",
      url: "gltf/wheel.glb",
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
      name: "environment2",
      url: "hdr/roof_garden_1k.hdr",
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
      url: "textures/surface_imperfections_normals.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
  ],
};
