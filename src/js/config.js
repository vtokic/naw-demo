import("./typedef.js");
import * as THREE from "three";
import {
  backrestType,
  assetType,
  seatType,
  camberRiserClampType,
  inputGroup,
  handrimType,
  footrestType,
  antitippers,
  frameType,
  casterType,
  lapstacker,
  flipUpHandles,
  poweredAxle,
} from "./enum.js";

// export const shopifyAssetsUrl = false;
export const shopifyAssetsUrl = "//notawheelchair.com/cdn/shop/t/28/assets/";

/**
 * Main application config
 * @type {configuration}
 */
export const config = {
  debug: true,
  startWithHelpers: false,
  splineNodeHelpers: true,
  splineHelper: true,
  vectorHelpers: true,
  distanceHelpers: true,
  axesHelper: true,
  loudAsserts: false,
  helperThickness: 4,
  seatAngleHardLimit: 12,
  supportThreshold: 18.5,
  plateThreshold: 18,
  footrestTaperThreshold: 1.5,
  defaultInput: {
    rearSeatWidth: 16,
    seatTaper: 0,
    frontSeatWidth: 13.5,
    seatDepth: 16.5,
    seatType: seatType.SOFT,
    lapstacker: lapstacker.NO,

    frameType: frameType.SQUARE,
    rearSeatHeight: 16, // 16,
    frontSeatHeight: 18.5, // 18.5,
    frameDepthExtension: 1,
    frontAngle: 85,
    frontFrameWidth: 13.5,
    frameTaper: 0,
    supportFrame: false,
    supportFramePresent: 0,

    backrestType: backrestType.MEDIUM,
    backrestHeight: 16,
    backrestAngle: 90,
    flipUpHandles: flipUpHandles.NO,

    seatToFootrest: 15.5,
    footrestAngle: 5,
    footrestWidth: 0,
    footrestType: footrestType.PLATE,

    centerOfGravity: 2.5,
    includeRearWheels: true,
    rearWheelCamber: 2,
    rearWheelSpacing: 1,
    rearWheelDiameter: 24,
    camberRiserClampType: camberRiserClampType.GUARD,
    handrimType: handrimType.ROUND,
    casterType: casterType.STANDARD,
    antitippers: antitippers.NO,
    poweredAxle: poweredAxle.YES,

    color1: "black",
    color2: "black",
    colorHandrim: "alublack",
  },

  inputLabels: {
    rearSeatWidth: "Rear Seat Width",
    seatTaper: "Seat Taper",
    frontSeatWidth: "Front Seat Width",
    seatDepth: "Seat Depth",
    seatType: "Seat Type",
    lapstacker: "Lapstacker",
    frameType: "Frame Type",
    rearSeatHeight: "Rear Seat Height",
    frontSeatHeight: "Front Seat Height",
    frameDepthExtension: "Frame Depth Extension",
    frontAngle: "Front Angle",
    frontFrameWidth: "Front Frame Width",
    frameTaper: "Frame Taper",
    frameType: "Frame Type",
    supportFrame: "Support Frame",
    supportFramePresent: "Support Frame",
    backrestType: "Backrest Type",
    backrestHeight: "Backrest Height",
    backrestAngle: "Backrest Angle",
    flipUpHandles: "Flip Up Handles",
    seatToFootrest: "Seat To Footrest",
    footrestAngle: "Footrest Angle",
    footrestWidth: "Footrest Width",
    footrestType: "Footrest Type",
    centerOfGravity: "Center of Gravity",
    includeRearWheels: "Include Rear Wheels",
    rearWheelSpacing: "Rear Wheel Spacing",
    rearWheelCamber: "Rear Wheel Camber",
    rearWheelDiameter: "RearWheel Diameter",
    camberRiserClampType: "Camber Riser Clamp Type",
    handrimType: "Handrim Type",
    casterType: "Caster Wheel Type",
    antitippers: "Antitippers",
    poweredAxle: "Powered Axle",
    color1: "Color 1",
    color2: "Color 2",
    colorHandrim: "Handrim Color",
  },

  // Orthographic camera frustum padding configuration
  orthographicPadding: {
    side: 350,
    front: 200,
    top: 200,
  },

  orthographicOffset: {
    side: {x: 0, y: 0, z: 0},
    front: {x: 0, y: 0, z: 0},
    top: {x: 0, y: 0, z: 200},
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
      camera: new THREE.Vector3(-1276, 0, 270),
      target: new THREE.Vector3(0, -126, 160),
    },

    // input camera positions

    [inputGroup.centerOfGravity]: {
      camera: new THREE.Vector3(-1276, 0, 270),
      target: new THREE.Vector3(0, -126, 160),
    },
    [inputGroup.rearWheelCamber]: {
      camera: new THREE.Vector3(0, -150, -1250),
      target: new THREE.Vector3(0, -170, 60),
    },
    [inputGroup.rearWheelSpacing]: {
      camera: new THREE.Vector3(0, -150, -1250),
      target: new THREE.Vector3(0, -170, 60),
    },
    [inputGroup.rearWheelDiameter]: {
      camera: new THREE.Vector3(-1276, 0, 270),
      target: new THREE.Vector3(0, -126, 160),
    },
    [inputGroup.frameType]: {
      camera: new THREE.Vector3(-35, 518, 1673),
      target: new THREE.Vector3(0, -70, 250),
    },
    [inputGroup.frameTaper]: {
      camera: new THREE.Vector3(-35, 518, 1673),
      target: new THREE.Vector3(0, -70, 250),
    },
    [inputGroup.frontFrameWidth]: {
      camera: new THREE.Vector3(-35, 518, 1673),
      target: new THREE.Vector3(0, -70, 250),
    },
  },

  assets: [
    {
      name: "antitipper",
      url: `${shopifyAssetsUrl || "gltf/"}antitipper.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "joystick",
      url: `${shopifyAssetsUrl || "gltf/"}joystick.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "poweredaxlefull",
      url: `${shopifyAssetsUrl || "gltf/"}poweredaxlefull3.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "backrest",
      url: `${shopifyAssetsUrl || "gltf/"}backrest.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "backrest2",
      url: `${shopifyAssetsUrl || "gltf/"}backrest2.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "backrest_clamp",
      url: `${shopifyAssetsUrl || "gltf/"}backrest_clamp.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "bolthead",
      url: `${shopifyAssetsUrl || "gltf/"}bolthead.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "brake",
      url: `${shopifyAssetsUrl || "gltf/"}brake_2025.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "camber",
      url: `${shopifyAssetsUrl || "gltf/"}camber.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "cambertubeclamp",
      url: `${shopifyAssetsUrl || "gltf/"}cambertubeclamp.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "caster",
      url: `${shopifyAssetsUrl || "gltf/"}caster_2026.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "clothesguard",
      url: `${shopifyAssetsUrl || "gltf/"}clothesguard.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "endcap",
      url: `${shopifyAssetsUrl || "gltf/"}endcap.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "handle",
      url: `${shopifyAssetsUrl || "gltf/"}handle.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "footrest",
      url: `${shopifyAssetsUrl || "gltf/"}footrest_2025.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "footrest2",
      url: `${shopifyAssetsUrl || "gltf/"}footrest_2025_2.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "hinge",
      url: `${shopifyAssetsUrl || "gltf/"}hinge_2025.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "lapstacker",
      url: `${shopifyAssetsUrl || "gltf/"}lapstacker.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "mainframe",
      url: `${shopifyAssetsUrl || "gltf/"}mainframe_2025.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "riserclamp_guard",
      url: `${shopifyAssetsUrl || "gltf/"}riserclamp_mount.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "tubeclamp",
      url: `${shopifyAssetsUrl || "gltf/"}tubeclamp.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "wheel",
      url: `${shopifyAssetsUrl || "gltf/"}wheel_2025.draco.glb`,
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "environment",
      url: `${shopifyAssetsUrl || "hdr/"}wrestling_gym_1k.hdr`,
      type: assetType.HDRI,
      options: {},
    },
    {
      name: "environment2",
      url: `${shopifyAssetsUrl || "hdr/"}roof_garden_1k.hdr`,
      type: assetType.HDRI,
      options: {},
    },
    {
      name: "surface_imperfections_roughness",
      url: `${
        shopifyAssetsUrl || "textures/"
      }surface_imperfections_roughness.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "surface_imperfections_normals",
      url: `${
        shopifyAssetsUrl || "textures/"
      }surface_imperfections_normals.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "fabric_normals",
      url: `${shopifyAssetsUrl || "textures/"}fabric_normal.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "glittermap",
      url: `${shopifyAssetsUrl || "textures/"}glittermap.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "glitternormal",
      url: `${shopifyAssetsUrl || "textures/"}glitter_normal.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "forgedCF_normals",
      url: `${shopifyAssetsUrl || "textures/"}forgedCF2_normals.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "forgedCF",
      url: `${shopifyAssetsUrl || "textures/"}forgedCF2.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "cloth_normals",
      url: `${shopifyAssetsUrl || "textures/"}cloth_normal.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "fabric_color",
      url: `${shopifyAssetsUrl || "textures/"}fabric_color.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "lining_normals",
      url: `${shopifyAssetsUrl || "textures/"}lining_normal.png`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "etched_normals",
      url: `${shopifyAssetsUrl || "textures/"}etched_normals.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "cloth_normals",
      url: `${shopifyAssetsUrl || "textures/"}cloth_normal.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "bump_normals",
      url: `${shopifyAssetsUrl || "textures/"}bump_normals.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "rough_normals",
      url: `${shopifyAssetsUrl || "textures/"}rough_normals.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "wood_normals",
      url: `${shopifyAssetsUrl || "textures/"}wood_normals.jpg`,
      type: assetType.TEXTURE,
      options: {},
    },
  ],
};
