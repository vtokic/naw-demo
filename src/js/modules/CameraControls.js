import { config } from "../config";
import { inputGroup } from "../enum";

class CameraControls {
  constructor(camera, controls, app) {
    this.stage = app.stage;
    this.camera = camera;
    this.controls = controls;
    this.lastCameraPosition = config.cameraPositions[inputGroup.ALL].camera;
    this.lastTargetPosition = config.cameraPositions[inputGroup.ALL].target;
    this.nextCameraPosition = config.cameraPositions[inputGroup.ALL].camera;
    this.nextTargetPosition = config.cameraPositions[inputGroup.ALL].target;
    this.cursor = 0;
    this.speed = 0.05;
  }
  focus(target) {
    this.cursor = 0;
    this.lastCameraPosition = this.camera.position.clone();
    this.lastTargetPosition = this.controls.target.clone();
    this.nextCameraPosition = config.cameraPositions[target].camera;
    this.nextTargetPosition = config.cameraPositions[target].target;

    if (
      this.lastCameraPosition.distanceToSquared(this.nextCameraPosition) > 0.00001 ||
      this.lastTargetPosition.distanceToSquared(this.nextTargetPosition) > 0.00001
    ) {
      requestAnimationFrame(() => this.animate());
    } else {
      console.log("no change = no animation");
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
      .lerp(this.nextCameraPosition, this.cursor);
    const frameTargetPosition = this.lastTargetPosition
      .clone()
      .lerp(this.nextTargetPosition, this.cursor);

    this.camera.position.set(frameCameraPosition.x, frameCameraPosition.y, frameCameraPosition.z);

    this.controls.target = frameTargetPosition;
    this.controls.update();

    this.stage.render();

    if (this.cursor < 1) {
      requestAnimationFrame(() => this.animate());
    }
  }
}
export default CameraControls;
