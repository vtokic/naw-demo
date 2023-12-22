import * as THREE from "three";

class Marker {
  /**
   *
   * @param {*} name
   * @param {*} position3D
   */
  constructor(DOMid, position3D, app, garbageCollector) {
    this.garbageCollector = garbageCollector;
    this.stage = app.stage;
    this.DOMid = DOMid;
    this.DOMElement = document.getElementById(this.DOMid);
    this.position3D = position3D;
    this.bind();
  }

  setPosition(position3D) {
    this.position3D = position3D;
  }

  bind() {
    this.garbageCollector.addListener({
      target: this.stage,
      event: "move",
      listener: () => {
        if (this.DOMElement) {
          const screenPosition = new THREE.Vector2();
          const position3D = this.position3D.clone();
          const domContainer = this.stage.container;
          const width = domContainer.offsetWidth;
          const height = domContainer.offsetHeight;
          const pixelRatio = window.devicePixelRatio;
          const camera = this.stage.camera;
          camera.updateMatrixWorld();
          position3D.project(camera);
          position3D.z = this.position3D.distanceToSquared(camera.position);

          const frustum = new THREE.Frustum();
          frustum.setFromProjectionMatrix(
            new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
          );

          screenPosition.x = Math.round((0.5 + position3D.x / 2) * (width / pixelRatio));
          screenPosition.y = Math.round((0.5 - position3D.y / 2) * (height / pixelRatio));
          this.DOMElement.style.top = `${screenPosition.y}px`;
          this.DOMElement.style.left = `${screenPosition.x}px`;
          this.DOMElement.setAttribute("data-z", position3D.z);
          if (frustum.containsPoint(this.position3D)) {
            this.DOMElement.style.display = "";
            this.DOMElement.style.zIndex = `-${Math.round(position3D.z / 1000 + 10000)}`;
          } else {
            this.DOMElement.style.display = "none";
          }
        }
      },
    });
  }

  update() {}
}
export default Marker;
