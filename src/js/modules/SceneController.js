import("../typedef");
import * as THREE from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {EffectComposer} from "three/addons/postprocessing/EffectComposer.js";
import {RenderPass} from "three/addons/postprocessing/RenderPass.js";
import {SSAOPass} from "three/addons/postprocessing/SSAOPass.js";
import {OutputPass} from "three/addons/postprocessing/OutputPass.js";
import {ShaderPass} from "three/addons/postprocessing/ShaderPass.js";
import {FXAAShader} from "three/addons/shaders/FXAAShader.js";
import {OutlineEffect} from "three/addons/effects/OutlineEffect.js";
import Stats from "three/addons/libs/stats.module.js";

import GarbageCollector from "./GarbageCollector";
import AssetLibrary from "./AssetLibrary";
import {deg2rad} from "../util";
import {inputGroup, tubeType} from "../enum";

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
     * Reference to the main application
     * @type {Configurator}
     */
    this.app = app;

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
    this.waitcounter = 0;

    /**
     * WebGL renderer
     * @type {THREE.WebGLRenderer}
     */
    this.renderer = this.setupRenderer(canvasContainer);
    this.outlineRenderer = new OutlineEffect(this.renderer, {
      defaultThickness: 0.0025,
    });
    this.useOutlineRenderer = false;

    /**
     * Scene is the container for all 3D elements
     * @type {THREE.Scene}
     */
    this.scene = this.setupScene();
    this.helperScene = this.setupScene();
    this.dimensionScene = this.setupScene();

    /**
     * hidden container for debug models
     * @type {THREE.Group}
     */
    this.debug = new THREE.Group();
    this.helperScene.add(this.debug);
    this.debug.visible = app.config.startWithHelpers;

    /**
     * container for dimension helpers
     * @type {THREE.Group}
     */
    this.dimensionHelpers = new THREE.Group();
    this.helperScene.add(this.dimensionHelpers);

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
    this.orthoScale = 1.4; // factor to scale the orthographic camera
    this.frontOrthographicCamera = null;
    this.sideOrthographicCamera = null;
    this.topOrthographicCamera = null;

    this.frontGroup = new THREE.Group();
    this.frontGroup.name = "front";
    this.frontGroup.visible = false;
    this.helperScene.add(this.frontGroup);

    this.sideGroup = new THREE.Group();
    this.sideGroup.name = "side";
    this.sideGroup.visible = false;
    this.helperScene.add(this.sideGroup);

    this.topGroup = new THREE.Group();
    this.topGroup.name = "top";
    this.topGroup.visible = false;
    this.helperScene.add(this.topGroup);

    this.camera = this.setupCamera(app);
    this.useOrthographicCamera = 0;

    /**
     * Orthographic camera renderers and canvases
     */
    this.orthographicRenderers = {};
    this.orthographicOutlineRenderers = {};
    this.orthographicCanvases = {};
    this.perspectiveFirstRenderInSidebar = false; // Track if perspective has been rendered in sidebar
    this.setupOrthographicCanvases();

    /**
     * Current active camera type for swapping
     * @type {string} 'perspective' | 'side' | 'front' | 'top'
     */
    this.activeCameraType = "perspective";

    /**
     * Camera mouse controls
     * @type {OrbitControls}
     */
    this.controls = this.setupCameraControls(app);

    /* setup postprocessing */
    const [composer, renderPass, ssaoPass, helperPass, outputPass, fxaaPass] =
      this.setupComposer();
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
    this.lights = this.setupLights(app);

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
    if (app.config.debug) {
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
    renderer.setSize(
      this.container.offsetWidth,
      this.container.offsetHeight,
      false
    );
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
  setupCamera(app) {
    // const camera = new THREE.OrthographicCamera();
    const camera = new THREE.PerspectiveCamera(
      45,
      this.container.offsetWidth / this.container.offsetHeight,
      1,
      10000
    );

    const [posX, posY, posZ] = [
      app.config.cameraPositions[inputGroup.ALL].camera.x,
      app.config.cameraPositions[inputGroup.ALL].camera.y,
      app.config.cameraPositions[inputGroup.ALL].camera.z,
    ];

    camera.position.set(posX, posY, posZ);
    camera.lookAt(app.config.cameraPositions[inputGroup.ALL].target);

    // Create a separate static perspective camera for sidebar rendering
    this.sidebarPerspectiveCamera = new THREE.PerspectiveCamera(
      45,
      1,
      1,
      10000
    ); // aspect will be set dynamically
    this.sidebarPerspectiveCamera.position.set(posX, posY, posZ);
    this.sidebarPerspectiveCamera.lookAt(
      app.config.cameraPositions[inputGroup.ALL].target
    );
    this.sidebarPerspectiveCamera.updateProjectionMatrix();

    this.sideOrthographicCamera = new THREE.OrthographicCamera(
      -this.container.offsetWidth / this.orthoScale,
      this.container.offsetWidth / this.orthoScale,
      this.container.offsetHeight / this.orthoScale,
      -this.container.offsetHeight / this.orthoScale,
      1,
      10000
    );
    this.sideOrthographicCamera.position.set(-1000, -50, 254);
    this.sideOrthographicCamera.lookAt(0, -50, 254);
    this.sideOrthographicCamera.updateProjectionMatrix();

    this.frontOrthographicCamera = new THREE.OrthographicCamera(
      -this.container.offsetWidth / this.orthoScale,
      this.container.offsetWidth / this.orthoScale,
      this.container.offsetHeight / this.orthoScale,
      -this.container.offsetHeight / this.orthoScale,
      1,
      10000
    );
    this.frontOrthographicCamera.position.set(0, -50, 1000);
    this.frontOrthographicCamera.lookAt(0, -50, 0);
    this.frontOrthographicCamera.updateProjectionMatrix();

    this.topOrthographicCamera = new THREE.OrthographicCamera(
      -this.container.offsetWidth / this.orthoScale,
      this.container.offsetWidth / this.orthoScale,
      this.container.offsetHeight / this.orthoScale,
      -this.container.offsetHeight / this.orthoScale,
      1,
      10000
    );
    this.topOrthographicCamera.position.set(0, 1000, 254);
    this.topOrthographicCamera.lookAt(0, 0, 254);
    this.topOrthographicCamera.updateProjectionMatrix();

    return camera;
  }

  /**
   * Sets up orthographic camera canvases and renderers
   */
  setupOrthographicCanvases() {
    const cameraTypes = ["side", "front", "top"];

    cameraTypes.forEach((type) => {
      const container = document.querySelector(
        `[data-cfg-ortho-canvas="${type}"]`
      );
      if (container) {
        // Create canvas
        const canvas = document.createElement("canvas");
        container.appendChild(canvas);

        // Create renderer
        const renderer = new THREE.WebGLRenderer({
          canvas: canvas,
          alpha: true,
          antialias: true,
        });
        renderer.toneMapping = THREE.ReinhardToneMapping;
        renderer.toneMappingExposure = 0.5;
        renderer.autoClear = false;
        renderer.shadowMap.enabled = true;

        // Create outline renderer for orthographic views
        const outlineRenderer = new OutlineEffect(renderer, {
          defaultThickness: 0.006,
          defaultColor: [0, 0, 0],
          defaultAlpha: 1.0,
          defaultKeepAlive: true,
        });

        // Store references
        this.orthographicCanvases[type] = canvas;
        this.orthographicRenderers[type] = renderer;
        this.orthographicOutlineRenderers[type] = outlineRenderer;
        this.garbageCollector.rememberDisposable(renderer);

        // Set up click handler for canvas swapping
        this.garbageCollector.addListener({
          target: container,
          event: "click",
          listener: () => this.swapCanvas(type),
        });
        this.garbageCollector.addListener({
          target: document.getElementById(`toggle-${type}`),
          event: "click",
          listener: () => this.swapCanvas(type),
        });
      }
    });

    // Set up perspective camera container and click handler
    const perspectiveContainer = document.querySelector(
      '[data-cfg-ortho-canvas="perspective"]'
    );
    if (perspectiveContainer) {
      // Create canvas for perspective view in sidebar
      const canvas = document.createElement("canvas");
      perspectiveContainer.appendChild(canvas);

      // Create renderer for perspective view in sidebar
      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
      });
      renderer.toneMapping = THREE.ReinhardToneMapping;
      renderer.toneMappingExposure = 0.5;
      renderer.autoClear = false;
      renderer.shadowMap.enabled = true;

      // Store references
      this.orthographicCanvases["perspective"] = canvas;
      this.orthographicRenderers["perspective"] = renderer;
      this.garbageCollector.rememberDisposable(renderer);
      this.garbageCollector.rememberDisposable(renderer);

      this.garbageCollector.addListener({
        target: perspectiveContainer,
        event: "click",
        listener: () => this.swapCanvas("perspective"),
      });
      this.garbageCollector.addListener({
        target: document.getElementById(`toggle-perspective`),
        event: "click",
        listener: () => this.swapCanvas("perspective"),
      });
    }

    // Initial resize
    this.resizeOrthographicCanvases();

    // Set initial camera visibility (perspective is active by default)
    // Don't call updateCameraLabels yet as it would override the HTML initial state
    // The HTML already has perspective set to display:none which is correct
  }

  /**
   * Swap main canvas with orthographic canvas
   * @param {string} cameraType - 'perspective', 'side', 'front', or 'top'
   */
  swapCanvas(cameraType) {
    if (this.activeCameraType === cameraType) return; // Already active

    this.activeCameraType = cameraType;

    // Update camera usage for main canvas
    if (cameraType === "perspective") {
      this.useOrthographicCamera = 0; // Use perspective camera
    } else {
      switch (cameraType) {
        case "front":
          this.useOrthographicCamera = 1;
          break;
        case "side":
          this.useOrthographicCamera = 2;
          break;
        case "top":
          this.useOrthographicCamera = 3;
          break;
      }
    }

    // Update labels and visibility
    this.updateCameraLabels();

    // Re-render everything as if window resized - this handles all camera updates and renders
    this.handleResize();
  }

  /**
   * Handle resize logic (extracted for reuse in window resize and canvas swapping)
   */
  handleResize() {
    const width = this.container.offsetWidth;
    const height = this.container.offsetHeight;

    // Update main renderer
    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);
    const pixelRatio = this.renderer.getPixelRatio();
    this.fxaaPass.material.uniforms["resolution"].value.x =
      1 / (width * pixelRatio);
    this.fxaaPass.material.uniforms["resolution"].value.y =
      1 / (height * pixelRatio);

    // Update main camera aspect ratio
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // Resize and update all orthographic canvases
    this.resizeOrthographicCanvases();

    // Update orthographic cameras with proper model bounds if we have a wheelchair model
    const wheelchairModel = this.scene.children.find(
      (child) => child.type === "Group" && child.children.length > 0
    );
    if (wheelchairModel && this.app.updateOrthographicCameras) {
      this.app.updateOrthographicCameras(wheelchairModel);
    }

    // Re-render everything
    this.stats.begin();
    this.render();
    this.renderOrthographicCameras();
  }

  /**
   * Update camera labels and visibility based on active camera
   */
  updateCameraLabels() {
    const cameraTypes = ["perspective", "side", "front", "top"];

    cameraTypes.forEach((type) => {
      const container = document.querySelector(
        `[data-cfg-ortho-canvas="${type}"]`
      );
      if (container) {
        if (type === this.activeCameraType) {
          container.style.display = "none"; // Hide the currently active view from sidebar
        } else {
          container.style.display = "flex";
        }
      }
    });
  }

  /**
   * Resize all orthographic canvases to match their containers
   */
  resizeOrthographicCanvases() {
    const allTypes = ["side", "front", "top", "perspective"];

    allTypes.forEach((type) => {
      const container = document.querySelector(
        `[data-cfg-ortho-canvas="${type}"]`
      );
      const renderer = this.orthographicRenderers[type];
      const canvas = this.orthographicCanvases[type];

      if (container && renderer && canvas) {
        const rect = container.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height - 20; // Account for label

        if (width > 0 && height > 0) {
          // Set renderer internal resolution to match container dimensions
          // Pass false to prevent automatic canvas style setting
          renderer.setSize(width, height, false);

          // Set canvas internal resolution attributes to match renderer
          // (This is different from CSS styling - it's the internal resolution)
          canvas.width = width;
          canvas.height = height;

          // Update perspective camera aspect ratio for sidebar rendering
          if (type === "perspective") {
            // We'll use the main camera but render it with the sidebar aspect ratio
            // The aspect ratio will be handled during rendering
          }
        }
      }
    });

    // Note: Don't call updateOrthographicCameraAspects here as it would override
    // the proper bounding box calculations from updateOrthographicCameras
    // Only update if we don't have a proper model-based calculation
  }

  /**
   * Update orthographic camera aspect ratios and frustums
   */
  updateOrthographicCameraAspects() {
    const cameras = {
      side: this.sideOrthographicCamera,
      front: this.frontOrthographicCamera,
      top: this.topOrthographicCamera,
    };

    Object.keys(cameras).forEach((type) => {
      const camera = cameras[type];
      const container = document.querySelector(
        `[data-cfg-ortho-canvas="${type}"]`
      );

      if (camera && container) {
        const rect = container.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height - 20; // Account for label

        if (width > 0 && height > 0) {
          // Use actual canvas dimensions for orthographic cameras
          // This ensures proper aspect ratio based on the actual container size
          const halfWidth = width / 2;
          const halfHeight = height / 2;

          camera.left = -halfWidth;
          camera.right = halfWidth;
          camera.top = halfHeight;
          camera.bottom = -halfHeight;
          camera.updateProjectionMatrix();
        }
      }
    });
  }

  /**
   * Sets up the mouse controls for the camera.
   * @returns {OrbitControls} `OrbitControls`
   */
  setupCameraControls(app) {
    const controls = new OrbitControls(this.camera, this.renderer.domElement);
    /*
    controls.enablePan = false;
    controls.enableZoom = false;
    */
    controls.minDistance = 50;
    controls.maxDistance = 3000;
    controls.target = app.config.cameraPositions[inputGroup.ALL].target;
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
      if (app.config.debug) {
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
        if (this.plane && !this.plane.hidden) {
          if (
            this.camera.position.y < this.plane.position.y &&
            this.plane.visible
          ) {
            this.plane.visible = false;
          } else if (
            this.camera.position.y > this.plane.position.y &&
            !this.plane.visible
          ) {
            this.plane.visible = true;
          }
        }

        if (app.config.debug) {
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
    fxaaPass.material.uniforms["resolution"].value.y =
      1 / (height * pixelRatio);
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

    const dirLight = new THREE.DirectionalLight(0xffeedd, 20);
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
    if (app.config.debug) {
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

  wait(i) {
    this.waitcounter += i;
    console.warn("waiting", this.waitcounter);
    if (this.waitcounter <= 0) {
      this.waitcounter = 0;
      console.warn("ready");
      this.render();
      this.renderOrthographicCameras();
    } else {
    }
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
        this.handleResize();
      },
    });

    this.isReady = true;
    this.stats.begin();
    this.render();
    this.renderOrthographicCameras();

    this.stats.end();
    // this.animate();
  }

  addWorldPlane(app) {
    // ground plane
    const geometry = new THREE.CircleGeometry(5000, 120);

    const plane = new THREE.Mesh(
      geometry,
      this.assetLibrary.getMaterial("planeShadow")
    );
    plane.rotateX(deg2rad(90));
    plane.rotateZ(deg2rad(45));
    plane.receiveShadow = true;
    plane.position.set(
      0,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2),
      0
    );

    this.add(plane);
    return plane;
  }

  /**
   * Render the camera's perspective into the scene and output it to canvas.
   */
  render() {
    // Only render if ready.
    if (this.isReady) {
      let orthographicCamera = false;
      let type;
      if (this.useOrthographicCamera) {
        switch (this.useOrthographicCamera) {
          case 1:
            orthographicCamera = this.frontOrthographicCamera;
            type = "front";
            break;
          case 2:
            orthographicCamera = this.sideOrthographicCamera;
            type = "side";
            break;
          case 3:
            orthographicCamera = this.topOrthographicCamera;
            type = "top";
            break;
        }
      }
      const camera = this.useOrthographicCamera
        ? orthographicCamera
        : this.camera;
      const isOrthographicView = this.useOrthographicCamera > 0;

      // If rendering orthographic camera in main canvas, update its frustum and enable technical mode
      if (isOrthographicView && orthographicCamera) {
        this.updateMainCanvasOrthographicCamera(
          orthographicCamera,
          this.useOrthographicCamera
        );
        this.enableTechnicalDrawingMode(type, true);
      }

      const renderer = this.useOutlineRenderer
        ? this.outlineRenderer
        : this.renderer;

      /**
       * Fired before render.
       *
       * @event SceneController#beforeRender
       * @type {CustomEvent}
       */
      const beforeRender = new CustomEvent("beforeRender", {
        detail: {},
      });
      this.dispatchEvent(beforeRender);

      this.stats.begin();
      renderer.clear();
      renderer.render(this.scene, camera);
      // this.composer.render();
      this.renderer.clearDepth();
      this.renderer.render(this.helperScene, camera);
      this.stats.end();

      // If we enabled technical mode for orthographic view, disable it now
      if (isOrthographicView && orthographicCamera) {
        this.disableTechnicalDrawingMode();
      }
    }
  }

  /**
   * Update orthographic camera frustum to match main canvas dimensions
   * @param {THREE.OrthographicCamera} camera - The orthographic camera to update
   * @param {number} cameraType - The camera type (1=front, 2=side, 3=top)
   */
  updateMainCanvasOrthographicCamera(camera, cameraType) {
    const width = this.container.offsetWidth;
    const height = this.container.offsetHeight;

    if (width <= 0 || height <= 0) return;

    // Get wheelchair model for bounding box calculation
    const wheelchairModel = this.scene.children.find(
      (child) => child.type === "Group" && child.children.length > 0
    );

    if (!wheelchairModel || !this.app.config.orthographicPadding) {
      // Fallback to simple pixel-based frustum if no model available
      const halfWidth = width / 2;
      const halfHeight = height / 2;
      camera.left = -halfWidth;
      camera.right = halfWidth;
      camera.top = halfHeight;
      camera.bottom = -halfHeight;
      camera.updateProjectionMatrix();
      return;
    }

    // Calculate bounding box and apply proper framing
    const box = new THREE.Box3().setFromObject(wheelchairModel);
    if (box.isEmpty()) return;

    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const aspect = width / height;
    const padding = this.app.config.orthographicPadding;

    let worldWidth, worldHeight;

    switch (cameraType) {
      case 1: // Front camera
        worldWidth = size.x + padding.front + padding.front;
        worldHeight = size.y + padding.front + padding.front;
        break;
      case 2: // Side camera
        worldWidth = size.z + padding.side + padding.side;
        worldHeight = size.y + padding.side + padding.side;
        break;
      case 3: // Top camera
        worldWidth = size.x + padding.top + padding.top;
        worldHeight = size.z + padding.top + padding.top;
        break;
      default:
        return;
    }

    // Adjust for aspect ratio
    const adjustedWidth = Math.max(worldWidth, worldHeight * aspect);
    const adjustedHeight = Math.max(worldHeight, worldWidth / aspect);

    // Update camera frustum based on camera type - set relative to lookAt target
    camera.left = -adjustedWidth / 2;
    camera.right = adjustedWidth / 2;
    camera.top = adjustedHeight / 2;
    camera.bottom = -adjustedHeight / 2;

    // Position camera and set lookAt target to frame the wheelchair
    switch (cameraType) {
      case 1: // Front camera
        camera.position.set(center.x, center.y, center.z + 1000);
        camera.lookAt(center.x, center.y, center.z);
        break;
      case 2: // Side camera
        camera.position.set(center.x - 1000, center.y, center.z);
        camera.lookAt(center.x, center.y, center.z);
        break;
      case 3: // Top camera
        camera.position.set(center.x, center.y + 1000, center.z);
        camera.lookAt(center.x, center.y, center.z);
        break;
    }

    camera.updateProjectionMatrix();
  }

  /**
   * Render all orthographic cameras to their respective canvases
   */
  renderOrthographicCameras() {
    const cameras = {
      side: this.sideOrthographicCamera,
      front: this.frontOrthographicCamera,
      top: this.topOrthographicCamera,
      perspective: this.sidebarPerspectiveCamera, // Use dedicated sidebar perspective camera
    };

    Object.keys(cameras).forEach((type) => {
      const camera = cameras[type];
      const renderer = this.orthographicRenderers[type];
      const outlineRenderer = this.orthographicOutlineRenderers[type];
      const container = document.querySelector(
        `[data-cfg-ortho-canvas="${type}"]`
      );

      // Only render if the camera is not currently active in main view and container is visible
      if (
        camera &&
        renderer &&
        container &&
        container.style.display !== "none"
      ) {
        // For orthographic cameras (not perspective), enable technical drawing mode
        const isOrthographic = type !== "perspective";

        // Store original camera state for perspective camera
        let originalAspect = null;
        if (type === "perspective") {
          originalAspect = camera.aspect;
          // Update perspective camera aspect ratio to match sidebar container
          const rect = container.getBoundingClientRect();
          const width = rect.width;
          const height = rect.height - 20; // Account for label
          if (width > 0 && height > 0) {
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
          }
        }

        if (isOrthographic) {
          this.enableTechnicalDrawingMode(type, false);
          /**
           * Fired before render.
           *
           * @event SceneController#beforeRender
           * @type {CustomEvent}
           */
          const beforeRender = new CustomEvent("beforeRender", {
            detail: {},
          });
          this.dispatchEvent(beforeRender);
          // Use outline renderer for orthographic views in technical drawing mode
          if (outlineRenderer) {
            renderer.clear();
            outlineRenderer.render(this.scene, camera);
            renderer.clearDepth();
            outlineRenderer.render(this.helperScene, camera);
          }
        } else {
          // Use regular renderer for perspective view with clean material state
          // Store current material state
          const activeMarker = this.app.activeMarker;
          this.app.materialControls.restoreMaterial();
          /**
           * Fired before render.
           *
           * @event SceneController#beforeRender
           * @type {CustomEvent}
           */
          const beforeRender = new CustomEvent("beforeRender", {
            detail: {},
          });
          this.dispatchEvent(beforeRender);

          // Render the sidebar perspective camera
          renderer.clear();
          renderer.render(this.scene, camera);
          renderer.clearDepth();
          renderer.render(this.helperScene, camera);

          // Double render on first perspective sidebar render to fix transparency issue
          if (!this.perspectiveFirstRenderInSidebar) {
            this.perspectiveFirstRenderInSidebar = true;
            renderer.clear();
            renderer.render(this.scene, camera);
            renderer.clearDepth();
            renderer.render(this.helperScene, camera);
          }

          // Restore original material state
          this.app.activeMarker = activeMarker;
          if (activeMarker) {
            this.app.materialControls.silouette(this.app, activeMarker.DOMid);
          }
        }

        if (isOrthographic) {
          this.disableTechnicalDrawingMode();
        }

        // Restore original perspective camera aspect ratio
        if (type === "perspective" && originalAspect !== null) {
          camera.aspect = originalAspect;
          camera.updateProjectionMatrix();
        }
      }
    });
  }

  /**
   * Enable technical drawing mode for orthographic rendering
   */
  enableTechnicalDrawingMode(type, helpers) {
    this.tempOrthographicCamera = this.useOrthographicCamera;
    switch (type) {
      case "front":
        this.useOrthographicCamera = 1;
        break;
      case "side":
        this.useOrthographicCamera = 2;
        break;
      case "top":
        this.useOrthographicCamera = 3;
        break;
    }

    // Store current state
    this.technicalModeState = {
      useOutlineRenderer: this.useOutlineRenderer,
      planeVisible: this.plane ? this.plane.visible : false,
      materialStates: new Map(),
    };

    // Enable technical drawing
    this.useOutlineRenderer = true;
    if (this.plane) {
      this.plane.hidden = true;
      this.plane.visible = false;
    }

    if (true) {
      this.helperScene.traverse((helper) => {
        if (helper.name === type) {
          helper.visible = true;
        }
      });
    }

    // Switch materials to technical drawing mode
    this.scene.traverse((object3D) => {
      if (object3D.name === "technicalDrawing") {
        object3D.visible = true;
      }
      if (object3D.isMesh && !object3D.realMaterial) {
        // Store original material
        this.technicalModeState.materialStates.set(object3D, object3D.material);
        // Switch to technical material
        object3D.material = this.assetLibrary.getMaterial("silouette2");
      }
    });
  }

  /**
   * Disable technical drawing mode and restore original state
   */
  disableTechnicalDrawingMode() {
    if (!this.technicalModeState) return;

    this.useOrthographicCamera = this.tempOrthographicCamera;

    // Restore renderer and plane state
    this.useOutlineRenderer = this.technicalModeState.useOutlineRenderer;
    if (this.plane) {
      this.plane.hidden = false;
      this.plane.visible = this.technicalModeState.planeVisible;
    }

    this.helperScene.traverse((helper) => {
      if (
        helper.name === "front" ||
        helper.name === "side" ||
        helper.name === "top"
      ) {
        helper.visible = false;
      }
    });

    // Restore materials
    this.scene.traverse((object3D) => {
      if (object3D.name === "technicalDrawing") {
        object3D.visible = false;
      }

      if (
        object3D.isMesh &&
        this.technicalModeState.materialStates.has(object3D)
      ) {
        // Restore original material
        object3D.material =
          this.technicalModeState.materialStates.get(object3D);
      }
    });

    // Clear state
    this.technicalModeState = null;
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
