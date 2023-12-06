import("../../typedef");
import Decoration from "../Decoration";

class Caster extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Caster` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node node at which the caster will be attached.
   */
  constructor(app, node) {
    super("caster", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "bolt") {
        object3D.material = app.assetLibrary.getMaterial("bolts");
      } else if (object3D.name && object3D.name === "fork") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "hub") {
        object3D.material = app.assetLibrary.getMaterial("blackmetal");
      } else if (object3D.name && object3D.name === "wing") {
        object3D.material = app.assetLibrary.getMaterial("tube");
      } else if (object3D.name && object3D.name === "tire") {
        object3D.material = app.assetLibrary.getMaterial("silicone");
      } else if (object3D.name && object3D.name === "endcap") {
        object3D.material = app.assetLibrary.getMaterial("plastic");
      }
    });

    this.attachAt(node.knot);
  }
}
export default Caster;
