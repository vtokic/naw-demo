import("./typedef.js");
import * as THREE from "three";
import { backrestType, assetType, seatType, camberRiserClampType, inputGroup } from "./enum.js";

export const config = {
  debug: true,
  startWithHelpers: false,
  splineNodeHelpers: true,
  splineHelper: true,
  loudAsserts: false,
  helperThickness: 4,
  /**
   * settings for the initial build
   * @type {ImperialInputOptions}
   */
  defaultInput: {
    camberRiserClampType: camberRiserClampType.GUARD,
    seatType: seatType.HARD,
    rearSeatWidth: 18,
    seatTaper: 0,
    frontSeatWidth: 12,
    seatDepth: 16,
    frameDepthExtension: 3,
    rearSeatHeight: 17,
    frontSeatHeight: 18,
    frontAngle: 85,
    seatToFootrest: 16,
    footrestAngle: 10,
    footrestWidth: 12.5,
    backrestType: backrestType.MEDIUM,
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
      target: new THREE.Vector3(0, 30, 230),
    },
    [inputGroup.FRAME]: {
      camera: new THREE.Vector3(-1390, -20, 260),
      target: new THREE.Vector3(0, -70, 250),
    },
    [inputGroup.BACKREST]: {
      camera: new THREE.Vector3(-610, 610, 700),
      target: new THREE.Vector3(0, 250, -110),
    },
    [inputGroup.FOOTREST]: {
      camera: new THREE.Vector3(-960, -110, 1010),
      target: new THREE.Vector3(0, -140, 320),
    },
    [inputGroup.WHEELS]: {
      camera: new THREE.Vector3(-1120, 10, 250),
      target: new THREE.Vector3(0, -170, -60),
    },

    // input camera positions
    [inputGroup.rearSeatWidth]: {
      camera: new THREE.Vector3(0, 1420, 320),
      target: new THREE.Vector3(0, 30, 230),
    },
    [inputGroup.seatTaper]: {
      camera: new THREE.Vector3(0, 770, 1010),
      target: new THREE.Vector3(0, 30, 230),
    },
    [inputGroup.frontSeatWidth]: {
      camera: new THREE.Vector3(0, 1210, 970),
      target: new THREE.Vector3(0, 30, 230),
    },
    [inputGroup.seatDepth]: {
      camera: new THREE.Vector3(-950, 1060, 270),
      target: new THREE.Vector3(0, 30, 230),
    },
    [inputGroup.frameDepthExtension]: {
      camera: new THREE.Vector3(-950, 1060, 270),
      target: new THREE.Vector3(0, 30, 230),
    },
    [inputGroup.rearSeatHeight]: {
      camera: new THREE.Vector3(-1300, 10, -230),
      target: new THREE.Vector3(0, -70, 250),
    },
    [inputGroup.frontSeatHeight]: {
      camera: new THREE.Vector3(-1150, 400, 850),
      target: new THREE.Vector3(0, -90, 370),
    },
    [inputGroup.frontAngle]: {
      camera: new THREE.Vector3(-1400, -180, 440),
      target: new THREE.Vector3(0, -230, 430),
    },
    // camberRiserClampType
    // seatType
    [inputGroup.seatToFootrest]: {
      camera: new THREE.Vector3(-920, 50, 1060),
      target: new THREE.Vector3(0, -40, 350),
    },
    [inputGroup.footrestAngle]: {
      camera: new THREE.Vector3(-1200, -280, 510),
      target: new THREE.Vector3(0, -330, 440),
    },
    // footrestWidth
    [inputGroup.backrestType]: {
      camera: new THREE.Vector3(-1170, 410, 0),
      target: new THREE.Vector3(0, 250, 0),
    },
    [inputGroup.backrestHeight]: {
      camera: new THREE.Vector3(0, 400, 960),
      target: new THREE.Vector3(0, 250, 0),
    },
    [inputGroup.backrestAngle]: {
      camera: new THREE.Vector3(-1170, 410, 0),
      target: new THREE.Vector3(0, 250, 0),
    },
    [inputGroup.centerOfGravity]: {
      camera: new THREE.Vector3(-1170, -100, 60),
      target: new THREE.Vector3(0, -170, 70),
    },
    [inputGroup.rearWheelSpacing]: {
      camera: new THREE.Vector3(0, -150, -1250),
      target: new THREE.Vector3(0, -170, 60),
    },
    [inputGroup.rearWheelCamber]: {
      camera: new THREE.Vector3(0, -150, -1250),
      target: new THREE.Vector3(0, -170, 60),
    },
    [inputGroup.rearWheelDiameter]: {
      camera: new THREE.Vector3(-1350, -50, 0),
      target: new THREE.Vector3(10, -130, 10),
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
      name: "brake",
      url: "gltf/brake.glb",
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
