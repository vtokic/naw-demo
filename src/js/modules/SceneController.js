import("../typedef");
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { FXAAShader } from "three/addons/shaders/FXAAShader.js";
import Stats from "three/addons/libs/stats.module.js";

import GarbageCollector from "./GarbageCollector";
import AssetLibrary from "./AssetLibrary";
import { config } from "../config";
import { deg2rad } from "../util";
import { inputGroup, tubeType } from "../enum";

class SceneController extends EventTarget {
  /**
   * Sets up and manages 3D environment
   *
   * @param {HTMLElement} canvasContainer The DOM element that will receive the `canvas` for rendering.
   * @param {App} app Application infrastructure.
   */
  constructor(canvasContainer, app, globalGarbageCollector) {
    super();
    /**
     * DOM parent of the canvas
     * @type {HTMLElement}
     */
    this.container = canvasContainer;

    /**
     * A library of preloaded and reusable assets
     * @type {AssetLibrary}
     */
    this.assetLibrary = app.assetLibrary;

    /**
     * Garbage collector for this `SceneController`s resources.
     * @type {GarbageCollector}
     */
    this.garbageCollector = globalGarbageCollector;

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
    this.helperScene = this.setupScene();

    /**
     * hidden container for debug models
     * @type {THREE.Group}
     */
    this.debug = new THREE.Group();
    this.helperScene.add(this.debug);
    this.debug.visible = app.config.startWithHelpers;

    /**
     * hidden container for debug models
     * @type {THREE.Group}
     */
    this.inputHelpers = new THREE.Group();
    this.helperScene.add(this.inputHelpers);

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

    /* setup postprocessing */
    const [composer, renderPass, ssaoPass, helperPass, outputPass, fxaaPass] = this.setupComposer();
    /**
     *  @type {EffectComposer}
     */
    this.composer = composer;
    /**
     *  @type {RenderPass}
     */
    this.renderPass = renderPass;
    /**
     *  @type {RenderPass}
     */
    this.helperPass = helperPass;
    /**
     *  @type {SSAOPass}
     */
    this.ssaoPass = ssaoPass;
    /**
     *  @type {OutputPass}
     */
    this.outputPass = outputPass;
    /**
     *  @type {ShaderPass}
     */
    this.fxaaPass = fxaaPass;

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

    this.willRender = false;

    this.setupHDRIEnvironment();

    this.plane = this.addWorldPlane(app);

    this.stats = new Stats();
    if (config.debug) {
      this.stats.dom.style.width = "80px";
      this.stats.dom.style.maxWidth = "80px";
      this.stats.dom.style.position = "fixed";
      this.stats.dom.style.left = "auto";
      this.stats.dom.style.right = "508px";
      this.stats.dom.style.top = "8px";
      document.body.appendChild(this.stats.dom);
    }

    this.ready();
  }

  /**
   * Creates and sets up the renderer.
   * @param {HTMLElement} canvasContainer The DOM element that will receive the `canvas` for rendering
   * @returns {THREE.WebGLRenderer}
   */
  setupRenderer(canvasContainer) {
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    renderer.toneMapping = THREE.ReinhardToneMapping;
    renderer.toneMappingExposure = 0.5;
    renderer.autoClear = false;
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(this.container.offsetWidth, this.container.offsetHeight);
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
      this.container.offsetWidth / this.container.offsetHeight,
      1,
      10000
    );

    const [posX, posY, posZ] = [
      config.cameraPositions[inputGroup.ALL].camera.x,
      config.cameraPositions[inputGroup.ALL].camera.y,
      config.cameraPositions[inputGroup.ALL].camera.z,
    ];

    camera.position.set(posX, posY, posZ);
    camera.lookAt(config.cameraPositions[inputGroup.ALL].target);

    return camera;
  }

  /**
   * Sets up the mouse controls for the camera.
   * @returns {OrbitControls} `OrbitControls`
   */
  setupCameraControls() {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    /*
    controls.enablePan = false;
    controls.enableZoom = false;
    */
    controls.minDistance = 50;
    controls.maxDistance = 3000;
    controls.target = config.cameraPositions[inputGroup.ALL].target;
    controls.update();

    /**
     * Fired when the camera moves.
     *
     * @event SceneController#move
     * @type {CustomEvent}
     */
    const move = new CustomEvent("move", {
      detail: {},
    });

    requestAnimationFrame(() => {
      this.dispatchEvent(move);
      if (config.debug) {
        const debug = document.querySelector("[data-cfg-debug]");
        if (debug) {
          debug.innerHTML = `
            camera position:
            ${this.camera.position.x.toFixed(0)}, 
            ${this.camera.position.y.toFixed(0)}, 
            ${this.camera.position.z.toFixed(0)}<br />
            looking at:
            ${this.controls.target.x.toFixed(0)}, 
            ${this.controls.target.y.toFixed(0)}, 
            ${this.controls.target.z.toFixed(0)}
          `;
        }
      }
    });

    this.garbageCollector.addListener({
      target: controls,
      event: "change",
      listener: () => {
        if (this.plane) {
          if (this.camera.position.y < this.plane.position.y && this.plane.visible) {
            this.plane.visible = false;
          } else if (this.camera.position.y > this.plane.position.y && !this.plane.visible) {
            this.plane.visible = true;
          }
        }

        if (config.debug) {
          const debug = document.querySelector("[data-cfg-debug]");
          if (debug) {
            debug.innerHTML = `
              camera position:
              ${this.camera.position.x.toFixed(0)}, 
              ${this.camera.position.y.toFixed(0)}, 
              ${this.camera.position.z.toFixed(0)}<br />
              looking at:
              ${this.controls.target.x.toFixed(0)}, 
              ${this.controls.target.y.toFixed(0)}, 
              ${this.controls.target.z.toFixed(0)}
            `;
          }
        }

        if (!this.willRender) {
          this.willRender = true;
          requestAnimationFrame(() => {
            this.willRender = false;
            this.render();
            this.dispatchEvent(move);
          });
        }
      },
    });

    return controls;
  }

  setupComposer() {
    const width = this.container.offsetWidth * 2;
    const height = this.container.offsetHeight * 2;

    const composer = new EffectComposer(this.renderer);
    composer.setSize(width, height);

    const renderPass = new RenderPass(this.scene, this.camera);
    composer.addPass(renderPass);

    const helperPass = new RenderPass(this.helperScene, this.camera);
    //composer.addPass(helperPass);

    const ssaoPass = new SSAOPass(this.scene, this.camera, width, height);
    ssaoPass.kernelRadius = 8;
    ssaoPass.minDistance = 0.0001;
    ssaoPass.maxDistance = 0.002;
    ssaoPass.output = SSAOPass.OUTPUT.Blur;
    composer.addPass(ssaoPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    const fxaaPass = new ShaderPass(FXAAShader);
    const pixelRatio = this.renderer.getPixelRatio();
    fxaaPass.material.uniforms["resolution"].value.x = 1 / (width * pixelRatio);
    fxaaPass.material.uniforms["resolution"].value.y = 1 / (height * pixelRatio);
    composer.addPass(fxaaPass);

    return [composer, renderPass, ssaoPass, helperPass, outputPass, fxaaPass];
  }

  /**
   * Sets up lights and returns an array of all the lights created.
   * @returns {THREE.Light[]} array of objects that inherit the `THREE.Light` class
   */
  setupLights() {
    const lights = [];
    // lights.push(new THREE.AmbientLight(0xffffff, 0.4));

    const dirLight = new THREE.DirectionalLight(0xffffff, 10);
    // dirLight.position.set(1000, 700, 1000);
    dirLight.position.set(-300, 1000, 500);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 4096;
    dirLight.shadow.mapSize.height = 4096;
    dirLight.shadow.camera.far = 2000;
    dirLight.shadow.camera.top = 450;
    dirLight.shadow.camera.right = 500;
    dirLight.shadow.camera.bottom = -950;
    dirLight.shadow.camera.left = -650;

    lights.push(dirLight);

    lights.forEach((light) => {
      this.scene.add(light);
    });
    /*
    if (config.debug) {
      this.shadowHelper = new THREE.CameraHelper(dirLight.shadow.camera);
      this.scene.add(this.shadowHelper);
      this.lightHelper = new THREE.DirectionalLightHelper(dirLight);
      this.scene.add(this.lightHelper);
    }
    */

    return lights;
  }

  /**
   * Set up the HDRI environment and start the animation loop when ready.
   * @async
   */
  async setupHDRIEnvironment() {
    let HDRItexture = this.assetLibrary.getHDRI("environment2");
    let pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    let envMap = pmremGenerator.fromEquirectangular(HDRItexture).texture;

    // this.scene.background = new THREE.Color(0xcccccc);
    // this.scene.background = envMap;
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
        const width = this.container.offsetWidth;
        const height = this.container.offsetHeight;

        this.renderer.setSize(width, height);
        this.composer.setSize(width, height);
        const pixelRatio = this.renderer.getPixelRatio();
        this.fxaaPass.material.uniforms["resolution"].value.x = 1 / (width * pixelRatio);
        this.fxaaPass.material.uniforms["resolution"].value.y = 1 / (height * pixelRatio);
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        /*
        const move = new CustomEvent("move", {
          detail: {},
        });
        this.dispatchEvent(move);
        */

        this.stats.begin();
        this.render();
        this.stats.end();
      },
    });

    this.isReady = true;
    this.stats.begin();
    this.render();
    this.stats.end();
    // this.animate();
  }

  addWorldPlane(app) {
    // ground plane
    const geometry = new THREE.CircleGeometry(5000, 120);
    /*
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x666666,
      side: 1,
      metalness: 0,
      roughness: 0.9,
    });
    */
    const material = new THREE.ShadowMaterial({
      side: 1,
      color: 0xaaaaaa,
      opacity: 1,
    });

    const plane = new THREE.Mesh(geometry, material);
    plane.rotateX(deg2rad(90));
    plane.rotateZ(deg2rad(45));
    plane.receiveShadow = true;
    plane.position.set(0, -(app.parameters.rearSeatHeight - tubeType.THICK / 2), 0);

    this.add(plane);
    return plane;
  }

  /**
   * Render the camera's perspective into the scene and output it to canvas.
   */
  render() {
    // Only render if ready.
    if (this.isReady) {
      this.stats.begin();
      this.renderer.clear();
      this.renderer.render(this.scene, this.camera);
      // this.composer.render();
      this.renderer.clearDepth();
      this.renderer.render(this.helperScene, this.camera);
      this.stats.end();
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
