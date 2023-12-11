import("../typedef.js");
import * as THREE from "three";

class VectorHelper {
  /**
   * @todo document this
   * @param {THREE.Vector3} vector
   * @param {THREE.Vector3} offset
   * @param {Number} color
   * @param {App} app
   */
  constructor(vector, offset, color, app) {
    if (app.config.debug) {
      this.group = new THREE.Group();

      this.material = app.assetLibrary.getMaterial("splineLine");
      this.material.color = new THREE.Color(color);
      this.material.opacity = 0.2;

      const geometry = new THREE.BufferGeometry().setFromPoints([
        offset.clone(),
        offset.clone().add(vector),
      ]);
      const mesh = new THREE.Line(geometry, this.material);
      mesh.computeLineDistances();
      mesh.renderOrder = 99999;
      mesh.onBeforeRender = function (renderer) {
        renderer.clearDepth();
      };
      this.group.add(mesh);

      app.stage?.debug.add(this.group);
    }
  }

  old_constructor(vector, offset, color, app) {
    if (app.config.debug) {
      console.dir(vector);
      let arrow = new THREE.ArrowHelper(vector, offset, vector.length(), color);
      arrow.traverse((o) => {
        o.renderOrder = 99999;
        o.onBeforeRender = function (renderer) {
          renderer.clearDepth();
        };
      });
      app.stage.debug.add(arrow);
      console.log(arrow);
    }
  }
}
export default VectorHelper;
