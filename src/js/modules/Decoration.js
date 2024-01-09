import("../typedef.js");
import * as THREE from "three";

class Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Decoration` class
   * @param {String} name label used to identify this object in the scene
   * @param {App} app Application infrastructure.
   */
  constructor(name, app) {
    this.name = "decoration_" + name;
    this.gltf = app.assetLibrary.getGLTF(name);
    this.model = new THREE.Group();
    this.model.name = this.name;
  }

  useGeometry(material) {
    let geometry = this.gltf.scene.children[0].geometry.clone();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.model.add(mesh);
  }

  useModel() {
    this.model.add(this.gltf.scene.clone());
  }

  addCustom(object3D) {
    this.model.add(object3D);
  }

  attachAt(target) {
    this.model.position.set(target.x, target.y, target.z);
  }

  lookAt(target) {
    this.model.lookAt(target);
  }
}

export default Decoration;
