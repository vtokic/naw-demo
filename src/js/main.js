import "../scss/styles.scss";
import * as bootstrap from "bootstrap";
require("jquery");
import * as THREE from "three";

import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRMap } from "./hdr";
import Tube from "./modules/Tube";

let camera, scene, renderer, controls, surf_imp;

const splinedebug = true;

const pipe = new Tube();
console.log(pipe);

init();
animate();

const pipeOD = 31.9;
const metalness = 0.85;
const roughness = 0.35;
const pipeCol = 0x99a4a6;

const origin = {
  coordinates: new THREE.Vector3(),
  direction: new THREE.Vector3(),
};

const end = {
  coordinates: new THREE.Vector3(),
  direction: new THREE.Vector3(),
};

/**
 * Page initialization
 *
 * Creates the scene, renderer, camera and lights. Loads assets (models and textures). Triggers `ready()` when assets are loaded.
 */
function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.getElementById("screen").appendChild(renderer.domElement);

  scene = new THREE.Scene();
  console.log(scene);
  scene.background = new THREE.Color(0x222222);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1500);
  camera.position.set(0, 0, 500);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.minDistance = 50;
  controls.maxDistance = 800;

  scene.add(new THREE.AmbientLight(0x666666));

  const dirLight = new THREE.DirectionalLight(0x666666, 1);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const textureLoader = new THREE.TextureLoader();
  surf_imp = textureLoader.load("textures/surf_imp_02.jpg");
  surf_imp.wrapT = THREE.MirroredRepeatWrapping;
  surf_imp.wrapS = THREE.MirroredRepeatWrapping;
  surf_imp.repeat.set(10, 1);

  const hdrMap = new HDRMap(
    //'hdr/adams_place_bridge_1k.hdr',
    "hdr/wrestling_gym_1k.hdr",
    // 'hdr/hdr1.hdr',
    renderer
  );
  const env = hdrMap.load();
  env.then((environment) => {
    console.log("env", environment);
    scene.background = environment;
    scene.environment = environment;
    ready();
  });
  /*
  const light = new THREE.PointLight(0xffffff, 3, 0, 0);
  light.position.copy(camera.position);
  scene.add(light);
  */
}
/**
 * Triggered when assets are loaded
 *
 * Populates the scene
 */
function ready() {
  // TUBEGEOMETRY TEST
  const path = new THREE.CurvePath();
  // create n random bezier curves
  const n = 6;
  const cols = [
    0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111,
    0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111,
    0x111111, 0x111111, 0x111111, 0x111111, 0x111111, 0x111111,
  ];
  let lastcontrolpoint;
  let lastpoint;

  for (let i = 0; i < n; i++) {
    const randomPoints = [];

    // create the 4 points of the curve
    for (let j = 0; j < 4; j++) {
      /*if (i === 0 && j === 0) {
          randomPoints.push(new THREE.Vector3(0, 0, 0));
        } else*/ if (i > 0 && j === 0) {
        // if there is a previous curve, use it's last point as the first point here
        randomPoints.push(new THREE.Vector3().copy(lastpoint));
      } else if (i > 0 && j === 1) {
        // if there is a previous curve, mirror the last control point
        let mirroredpoint = new THREE.Vector3()
          .copy(lastcontrolpoint)
          .add(lastpoint.negate())
          .negate()
          .add(lastpoint.negate());
        randomPoints.push(new THREE.Vector3().copy(mirroredpoint));
      } else {
        randomPoints.push(
          new THREE.Vector3(
            (i * 4 + j - 10) * 20,
            THREE.MathUtils.randFloat(-50, 50),
            THREE.MathUtils.randFloat(-50, 50)
          )
        );

        if (i === 0 && j === 0) {
          // store origin
          origin.coordinates = new THREE.Vector3().copy(randomPoints[randomPoints.length - 1]);
        } else if (i === 0 && j === 1) {
          origin.direction = new THREE.Vector3().copy(randomPoints[randomPoints.length - 1]);
        }

        if (i === n - 1 && j === 3) {
          // store origin
          end.coordinates = new THREE.Vector3().copy(randomPoints[randomPoints.length - 1]);
        } else if (i === n - 1 && j === 2) {
          end.direction = new THREE.Vector3().copy(randomPoints[randomPoints.length - 1]);
        }

        if (j === 2) {
          // save last control point for next curve
          lastcontrolpoint = new THREE.Vector3().copy(randomPoints[randomPoints.length - 1]);
        } else if (j === 3) {
          // save last point for next curve
          lastpoint = new THREE.Vector3().copy(randomPoints[randomPoints.length - 1]);
        }
      }
      let geometry;
      if (j === 0 || j === 3) {
        // geometry = new THREE.SphereGeometry(pipeOD+0.1, 128, 64)
        geometry = new THREE.SphereGeometry(3, 128, 64);
      } else {
        geometry = new THREE.SphereGeometry(2, 32, 16);
      }
      // color: cols[i * 4 + j],
      let roughness = surf_imp.clone();
      roughness.repeat.set(1, 1);
      const material = new THREE.MeshPhysicalMaterial({
        color: cols[i * 4 + j],
        side: 0,
        metalness: metalness / 2,
        roughnessMap: roughness,
      });
      material.envMapIntensity = 1;
      material.needsUpdate = true;

      const material2 = new THREE.MeshPhysicalMaterial({
        color: cols[i * 4 + j],
        side: 0,
        metalness: metalness / 2,
        roughnessMap: roughness,
        transparent: true,
        opacity: 0.1,
      });
      material2.envMapIntensity = 1;
      material2.needsUpdate = true;

      const sphere = new THREE.Mesh(geometry, material);
      sphere.position.copy(randomPoints[randomPoints.length - 1]);
      if (splinedebug) scene.add(sphere);

      const sphere2 = new THREE.Mesh(geometry, material2);
      sphere2.position.copy(randomPoints[randomPoints.length - 1]);
      sphere2.renderOrder = 999;
      sphere2.onBeforeRender = function (renderer) {
        renderer.clearDepth();
      };
      if (splinedebug) scene.add(sphere2);
    }

    const lineMaterial1 = new THREE.LineDashedMaterial({
      color: cols[i * 4 + 1],
      linewidth: 1,
      dashSize: 2,
      gapSize: 2,
    });
    const lineMaterial2 = new THREE.LineDashedMaterial({
      color: cols[i * 4 + 2],
      linewidth: 1,
      dashSize: 2,
      gapSize: 2,
      transparent: true,
      opacity: 0.2,
    });

    const lineGeometry1 = new THREE.BufferGeometry().setFromPoints([
      randomPoints[0],
      randomPoints[1],
    ]);
    const line1 = new THREE.Line(lineGeometry1, lineMaterial1);
    line1.computeLineDistances();
    if (splinedebug) scene.add(line1);

    const line1a = new THREE.Line(lineGeometry1, lineMaterial2);
    line1a.renderOrder = 999;
    line1a.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    line1a.computeLineDistances();
    if (splinedebug) scene.add(line1a);

    const lineGeometry2 = new THREE.BufferGeometry().setFromPoints([
      randomPoints[2],
      randomPoints[3],
    ]);
    const line2 = new THREE.Line(lineGeometry2, lineMaterial1);
    line2.computeLineDistances();
    if (splinedebug) scene.add(line2);

    const line2a = new THREE.Line(lineGeometry2, lineMaterial2);
    line2a.renderOrder = 999;
    line2a.onBeforeRender = function (renderer) {
      renderer.clearDepth();
    };
    line2a.computeLineDistances();
    if (splinedebug) scene.add(line2a);

    const curveSegment = new THREE.CubicBezierCurve3(
      randomPoints[0],
      randomPoints[1],
      randomPoints[2],
      randomPoints[3]
    );
    path.add(curveSegment);
  }

  const curveGeometry = new THREE.BufferGeometry().setFromPoints(path.getPoints(50));
  const curveMaterial = new THREE.LineBasicMaterial({
    color: 0x003388,
    linewidth: 2,
    transparent: true,
    opacity: 0.7,
  });
  const curveMesh = new THREE.LineSegments(curveGeometry, curveMaterial);
  curveMesh.renderOrder = 999;
  curveMesh.onBeforeRender = function (renderer) {
    renderer.clearDepth();
  };
  curveMesh.computeLineDistances();
  if (splinedebug) scene.add(curveMesh);

  const geometry = new THREE.TubeGeometry(path, 1024, pipeOD / 2, 30, false);
  const endcapGeometry = new THREE.CircleGeometry(pipeOD / 2, 30);

  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
  });
  const meshMaterial = new THREE.MeshPhysicalMaterial({
    color: pipeCol,
    side: 0,
    metalness,
    roughnessMap: surf_imp,
  });
  meshMaterial.envMapIntensity = 1;
  meshMaterial.needsUpdate = true;

  const mesh = new THREE.Mesh(geometry, meshMaterial);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  const endcap = new THREE.Mesh(endcapGeometry, meshMaterial);
  endcap.castShadow = true;
  endcap.receiveShadow = true;
  endcap.position.set(end.coordinates.x, end.coordinates.y, end.coordinates.z);

  const capdirection = new THREE.Vector3()
    .copy(end.direction)
    .add(end.coordinates.negate())
    .negate()
    .add(end.coordinates.negate());

  endcap.lookAt(capdirection);

  scene.add(endcap);

  const wireframe = new THREE.LineSegments(geometry, lineMaterial);
  // scene.add(wireframe);

  const gltfloader = new GLTFLoader();
  gltfloader.load(
    // resource URL
    "gltf/mainframe-attachment_holes-decorator.glb",
    // called when the resource is loaded
    function (gltf) {
      // scene.add(gltf.scene);

      gltf.animations; // Array<THREE.AnimationClip>
      gltf.scene.scale.set(1000, 1000, 1000); // THREE.Group
      gltf.scenes; // Array<THREE.Group>
      gltf.cameras; // Array<THREE.Camera>
      gltf.asset; // Object

      console.log(gltf);

      const geometry = gltf.scene.children[0].geometry.clone();
      //const geometry = BufferGeometryUtils.mergeVertices(gltf.scene.children[0].geometry, 0.5);
      // geometry.computeVertexNormals();

      let roughness = surf_imp.clone();
      roughness.repeat.set(4, 4);
      const meshMaterial = new THREE.MeshPhysicalMaterial({
        color: pipeCol,
        side: 0,
        metalness,
        roughnessMap: roughness,
      });
      meshMaterial.envMapIntensity = 1;
      meshMaterial.needsUpdate = true;

      const mesh = new THREE.Mesh(geometry, meshMaterial);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      mesh.geometry.computeBoundingBox();
      mesh.position.set(origin.coordinates.x, origin.coordinates.y, origin.coordinates.z);
      mesh.lookAt(origin.direction);

      const box = new THREE.Box3();
      box.setFromObject(mesh);
      console.log(mesh);
      console.log(box);
    },
    // called while loading is progressing
    function (xhr) {
      console.log((xhr.loaded / xhr.total) * 100 + "% loaded");
    },
    // called when loading has errors
    function (error) {
      console.log("An error happened");
    }
  );
}
/**
 * Renders the scene on each frame
 */
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
