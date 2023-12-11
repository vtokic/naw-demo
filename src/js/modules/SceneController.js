import("../typedef");
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import GarbageCollector from "./GarbageCollector";
import AssetLibrary from "./AssetLibrary";
import { config } from "../config";
import { deg2rad } from "../util";

class SceneController {
  /**
   * Sets up and manages 3D environment
   *
   * @param {HTMLElement} canvasContainer The DOM element that will receive the `canvas` for rendering.
   * @param {App} app Application infrastructure.
   */
  constructor(canvasContainer, app) {
    /**
     * A library of preloaded and reusable assets
     * @type {AssetLibrary}
     */
    this.assetLibrary = app.assetLibrary;

    /**
     * Garbage collector for this `SceneController`s resources.
     * @type {GarbageCollector}
     */
    this.garbageCollector = app.garbageCollector;

    /**
     * flag indicating that the scene is ready for rendering.
     */
    this.isReady = false;

    /**
     * WebGL renderer
     * @type {THREE.WebGLRenderer}
     */
    this.renderer = this.setupRenderer(canvasContainer);

    /**
     * Scene is the container for all 3D elements
     * @type {THREE.Scene}
     */
    this.scene = this.setupScene();

    /**
     * hidden container for debug models
     * @type {THREE.Group}
     */
    this.debug = new THREE.Group();
    this.scene.add(this.debug);
    this.debug.visible = app.config.startWithHelpers;

    this.garbageCollector.addListener({
      target: document.getElementById("toggleDebug"),
      event: "click",
      listener: () => {
        this.debug.visible = !this.debug.visible;
        this.render();
      },
    });

    /**
     * A perspective view into the scene
     * @type {THREE.PerspectiveCamera}
     */
    this.camera = this.setupCamera();

    /**
     * Camera mouse controls
     * @type {OrbitControls}
     */
    this.controls = this.setupCameraControls();

    this.shadowHelper;
    this.lightHelper;
    /**
     * Array of objects that inherit from the `THREE.Light` class.
     * @type {THREE.Light[]}
     */
    this.lights = this.setupLights();

    /**
     * Keeps track of the current animation frame
     * so that the animation can be stopped if needed.
     * Set by `SceneController.animate`.
     * - @see {@link SceneController#animate}
     * @type {Number}
     */
    this.animationFrame;

    this.setupHDRIEnvironment();

    this.addWorldPlane(app);

    this.ready();
  }

  /**
   * Creates and sets up the renderer.
   * @param {HTMLElement} canvasContainer The DOM element that will receive the `canvas` for rendering
   * @returns {THREE.WebGLRenderer}
   */
  setupRenderer(canvasContainer) {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    canvasContainer.replaceChildren(renderer.domElement);
    this.garbageCollector.rememberDisposable(renderer);
    return renderer;
  }

  /**
   * Creates and sets up the scene.
   * @returns {THREE.Scene}
   */
  setupScene() {
    const scene = new THREE.Scene();
    this.garbageCollector.rememberObject3D(scene);
    return scene;
  }

  /**
   * Creates and sets up the camera.
   * @param {HTMLElement} canvasContainer
   * @returns {THREE.WebGLRenderer}
   */
  setupCamera() {
    // const camera = new THREE.OrthographicCamera();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      1,
      10000
    );

    // camera.position.set(0, 0, 500);
    camera.position.set(config.cameraPosition.x, config.cameraPosition.y, config.cameraPosition.z);

    return camera;
  }

  /**
   * Sets up the mouse controls for the camera.
   * @returns {OrbitControls} `OrbitControls`
   */
  setupCameraControls() {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    controls.minDistance = 50;
    controls.maxDistance = 3000;
    controls.target = new THREE.Vector3(0, 0, 254);
    controls.update();

    this.garbageCollector.addListener({
      target: controls,
      event: "change",
      listener: () => this.render(),
    });

    return controls;
  }

  /**
   * Sets up lights and returns an array of all the lights created.
   * @returns {THREE.Light[]} array of objects that inherit the `THREE.Light` class
   */
  setupLights() {
    const lights = [];
    // lights.push(new THREE.AmbientLight(0xffffff, 0.4));

    const dirLight = new THREE.DirectionalLight(0xffffff, 5);
    dirLight.position.set(1000, 700, 1000);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 4096;
    dirLight.shadow.mapSize.height = 4096;
    dirLight.shadow.camera.far = 5000;
    dirLight.shadow.camera.top = 1024;
    dirLight.shadow.camera.right = 1024;
    dirLight.shadow.camera.bottom = -1024;
    dirLight.shadow.camera.left = -1024;

    lights.push(dirLight);

    lights.forEach((light) => {
      this.scene.add(light);
    });
    if (config.debug) {
      /*
      this.shadowHelper = new THREE.CameraHelper(dirLight.shadow.camera);
      this.scene.add(this.shadowHelper);
      this.lightHelper = new THREE.DirectionalLightHelper(dirLight);
      this.scene.add(this.lightHelper);
      */
    }

    return lights;
  }

  /**
   * Set up the HDRI environment and start the animation loop when ready.
   * @async
   */
  async setupHDRIEnvironment() {
    let HDRItexture = this.assetLibrary.getHDRI("environment");
    let pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    let envMap = pmremGenerator.fromEquirectangular(HDRItexture).texture;

    this.scene.background = new THREE.Color(0x336699);
    //this.scene.background = envMap;
    this.scene.environment = envMap;
  }

  /**
   * when the stage is ready, bind events and start rendering
   */
  ready() {
    // bind event listeners
    this.garbageCollector.addListener({
      target: window,
      event: "resize",
      listener: () => {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.render();
      },
    });

    this.isReady = true;
    this.render();
    // this.animate();
  }

  addWorldPlane(app) {
    // ground plane
    const geometry = new THREE.CircleGeometry(5000, 120);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x336699,
      side: 1,
      metalness: 0,
      roughness: 0.9,
    });
    const plane = new THREE.Mesh(geometry, material);
    plane.rotateX(deg2rad(90));
    plane.rotateZ(deg2rad(45));
    plane.receiveShadow = true;
    plane.position.set(0, -app.parameters.rearSeatHeight, 0);
    this.add(plane);
  }

  /**
   * Render the camera's perspective into the scene and output it to canvas.
   */
  render() {
    // Only render if ready.
    if (this.isReady) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  animate() {
    /*
    this.lights[0].position.set(
      Math.sin(this.animationFrame / 100) * 1000,
      1000,
      Math.cos(this.animationFrame / 100) * 1000
    );
    this.shadowHelper.update();
    this.lightHelper.update();
    this.render();

    this.animationFrame = requestAnimationFrame(() => this.animate());
    */
  }

  /**
   * Add the object to the scene
   * @param {THREE.Object3D} object3D `THREE.Object3D` object
   */
  add(object3D) {
    this.scene.add(object3D);
  }
}

export default SceneController;
