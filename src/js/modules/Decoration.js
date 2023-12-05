import * as THREE from "three";
import AssetLibrary from "./AssetLibrary";

class Decoration {
  /**
   *
   * @param {String} name
   * @param {AssetLibrary} assetLibrary
   */
  constructor(name, assetLibrary) {
    this.gltf = assetLibrary.getGLTF(name);
    this.model = new THREE.Group();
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
