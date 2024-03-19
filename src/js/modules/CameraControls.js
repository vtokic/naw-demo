import { config } from "../config";
import { inputGroup } from "../enum";

class CameraControls {
  /**
   * Used for animating between camera positions
   * @param {THREE.PerspectiveCamera} camera The camera property of the `SceneController` instance
   * @param {OrbitControls} controls The controls property of the `SceneController` instance
   * @param {Configurator} app refderence to the main application and state
   */
  constructor(camera, controls, app) {
    this.stage = app.stage;
    this.camera = camera;
    this.controls = controls;
    this.target = inputGroup.ALL;
    this.lastCameraPosition = config.cameraPositions[inputGroup.ALL].camera;
    this.lastTargetPosition = config.cameraPositions[inputGroup.ALL].target;
    this.nextCameraPosition = config.cameraPositions[inputGroup.ALL].camera;
    this.nextTargetPosition = config.cameraPositions[inputGroup.ALL].target;
    this.currentCameraPosition = undefined;
    this.currentTargetPosition = undefined;
    this.cursor = 1;
    this.speed = 0.03;
    this.animationFrame;
    this.delay;
  }

  tempFocus(target) {
    if (
      this.nextCameraPosition == config.cameraPositions[target].camera &&
      this.nextTargetPosition == config.cameraPositions[target].target
    ) {
      // we're already running this camera move, do nothing
      return;
    }

    clearTimeout(this.delay);
    if (!this.currentCameraPosition && this.cursor === 1) {
      // this.currentCameraPosition = this.camera.position.clone();
      // this.currentTargetPosition = this.controls.target.clone();
    }
    this.lastCameraPosition = this.camera.position.clone();
    this.lastTargetPosition = this.controls.target.clone();
    this.nextCameraPosition = config.cameraPositions[target].camera;
    this.nextTargetPosition = config.cameraPositions[target].target;

    this.applyFocus();
  }

  restoreFocus() {
    if (this.currentCameraPosition) {
      this.lastCameraPosition = this.camera.position.clone();
      this.lastTargetPosition = this.controls.target.clone();
      this.nextCameraPosition = this.currentCameraPosition;
      this.nextTargetPosition = this.currentTargetPosition;
      this.currentCameraPosition = undefined;
      this.currentTargetPosition = undefined;
      this.applyFocus();
    } else {
      this.focus(this.target);
    }
  }

  focus(target) {
    this.target = target;
    this.lastCameraPosition = this.camera.position.clone();
    this.lastTargetPosition = this.controls.target.clone();
    this.nextCameraPosition = config.cameraPositions[target].camera;
    this.nextTargetPosition = config.cameraPositions[target].target;
    this.currentCameraPosition = config.cameraPositions[target].camera;
    this.currentTargetPosition = config.cameraPositions[target].target;

    this.applyFocus();
  }

  applyFocus() {
    // return;
    cancelAnimationFrame(this.animationFrame);
    this.cursor = 0;

    if (
      this.lastCameraPosition.distanceToSquared(this.nextCameraPosition) > 0.00001 ||
      this.lastTargetPosition.distanceToSquared(this.nextTargetPosition) > 0.00001
    ) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
    } else {
      // no change = no animation
    }
  }

  animate() {
    this.cursor += this.speed;
    const alpha = -0.5 * Math.cos(this.cursor * Math.PI) + 0.5;

    if (this.cursor > 1) {
      this.cursor = 1;
    }
    const frameCameraPosition = this.lastCameraPosition
      .clone()
      .lerp(this.nextCameraPosition, alpha);
    const frameTargetPosition = this.lastTargetPosition
      .clone()
      .lerp(this.nextTargetPosition, alpha);

    this.camera.position.set(frameCameraPosition.x, frameCameraPosition.y, frameCameraPosition.z);

    this.controls.target = frameTargetPosition;
    this.controls.update();

    this.stage.render();

    if (this.cursor < 1) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
    }
  }
}
export default CameraControls;
