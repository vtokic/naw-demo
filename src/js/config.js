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
  seatPillow,
} from "./enum.js";

/**
 * Main application config
 * @type {configuration}
 */
export const config = {
  debug: false,
  startWithHelpers: false,
  splineNodeHelpers: true,
  splineHelper: true,
  loudAsserts: false,
  helperThickness: 4,
  defaultInput: {
    rearSeatWidth: 16,
    seatTaper: 0,
    frontSeatWidth: 13.5,
    seatDepth: 16.5,
    seatType: seatType.HARD,
    //seatPillow: seatPillow.YES,

    rearSeatHeight: 16,
    frontSeatHeight: 18.5,
    frameDepthExtension: 1,
    frontAngle: 85,

    backrestType: backrestType.MEDIUM,
    backrestHeight: 16, // 14,
    backrestAngle: 90,

    seatToFootrest: 15.5,
    footrestAngle: 5,
    footrestWidth: 0,
    footrestType: footrestType.PLATE,

    centerOfGravity: 2.5,
    rearWheelCamber: 2,
    rearWheelSpacing: 1,
    rearWheelDiameter: 24,
    camberRiserClampType: camberRiserClampType.GUARD,
    handrimType: handrimType.ROUND,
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
    [inputGroup.rearWheelCamber]: {
      camera: new THREE.Vector3(0, -150, -1250),
      target: new THREE.Vector3(0, -170, 60),
    },
    [inputGroup.rearWheelSpacing]: {
      camera: new THREE.Vector3(0, -150, -1250),
      target: new THREE.Vector3(0, -170, 60),
    },
    [inputGroup.rearWheelDiameter]: {
      camera: new THREE.Vector3(-1350, -50, 0),
      target: new THREE.Vector3(10, -130, 10),
    },
  },

  assets: [
    {
      name: "backrest",
      url: "gltf/backrest.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "backrest2",
      url: "gltf/backrest2.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "backrest_clamp",
      url: "gltf/backrest_clamp.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "bolthead",
      url: "gltf/bolthead.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "brake",
      url: "gltf/brake.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "camber",
      url: "gltf/camber.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "cambertubeclamp",
      url: "gltf/cambertubeclamp.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "caster",
      url: "gltf/caster.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "clothesguard",
      url: "gltf/clothesguard.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "endcap",
      url: "gltf/endcap.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "footrest",
      url: "gltf/footrest.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "hinge",
      url: "gltf/hinge.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "mainframe",
      url: "gltf/mainframe.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "riserclamp_guard",
      url: "gltf/riserclamp_mount.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "tubeclamp",
      url: "gltf/tubeclamp.draco.glb",
      type: assetType.DRACO,
      options: {},
    },
    {
      name: "wheel",
      url: "gltf/wheel.draco.glb",
      type: assetType.DRACO,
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
    {
      name: "fabric_normals",
      url: "textures/fabric_normal.png",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "fabric_color",
      url: "textures/fabric_color.png",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "lining_normals",
      url: "textures/lining_normal.png",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "etched_normals",
      url: "textures/etched_normals.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "cloth_normals",
      url: "textures/cloth_normal.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "bump_normals",
      url: "textures/bump_normals.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "rough_normals",
      url: "textures/rough_normals.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
    {
      name: "wood_normals",
      url: "textures/wood_normals.jpg",
      type: assetType.TEXTURE,
      options: {},
    },
  ],
};
