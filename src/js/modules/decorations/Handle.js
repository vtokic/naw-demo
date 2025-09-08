import("../../typedef");
import Decoration from "../Decoration";

class Handle extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Endcap` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node Application infrastructure.
   */
  constructor(app, node, tubeThickness, seatAngle) {
    super("handle", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "body") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin", 0x000000);
      } else if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
      } else if (object3D.name && object3D.name === "hinge") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "grip") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
      }
    });

    this.attachAt(node.knot);
    this.lookAt(node.getLookAt());
    console.log("handle angle ", +seatAngle);
    // -1.356321137218039e-16
    if (+seatAngle < 1e-8) {
      this.model.rotateZ(Math.PI);
    }
  }
}
export default Handle;
