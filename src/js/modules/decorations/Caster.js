import("../../typedef");
import {casterType, poweredAxle} from "../../enum";
import {in2mm} from "../../util";
import Decoration from "../Decoration";

class Caster extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Caster` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node node at which the caster will be attached.
   */
  constructor(app, legExtensionNode) {
    super("caster", app);

    const node = legExtensionNode.clone();
    node.label = "dummyLegNode";

    const isStandard = app.parameters.casterType === casterType.STANDARD;
    const isFrog = app.parameters.casterType === casterType.FROG;
    const isOffroad = app.parameters.casterType === casterType.OFFROAD;
    const isPowered = +app.parameters.poweredAxle === poweredAxle.YES;

    if (isFrog) {
      node.nudge(in2mm(-3) - 8.88);
    } else if (isOffroad) {
      node.nudge(in2mm(-3) - 30.2);
    } else if (isPowered) {
      node.nudge(in2mm(-3) - 11);
    } else {
      node.nudge(in2mm(-3));
    }

    this.wingNode = node;

    this.useModel();

    const r = 0 * Math.PI;

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      if (object3D.name && object3D.name === "bolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.visible = isStandard || isPowered;
      } else if (object3D.name && object3D.name === "poweredTire") {
        object3D.material = app.assetLibrary.getMaterial("rubberGloss");
        object3D.visible = !!isPowered;
      } else if (object3D.name && object3D.name === "endcap") {
        object3D.material = app.assetLibrary.getMaterial("plasticSatin");
      } else if (object3D.name && object3D.name === "wing") {
        object3D.material = app.assetLibrary.getMaterial("aluSatin");
      } else if (object3D.name && object3D.name === "fork") {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
        object3D.visible = isStandard || isPowered;
      } else if (object3D.name && object3D.name === "hub") {
        object3D.material = app.assetLibrary.getMaterial("aluGloss");
        object3D.visible = isStandard && !isPowered;
      } else if (object3D.name && object3D.name === "tire") {
        object3D.material = app.assetLibrary.getMaterial("rubberGloss");
        object3D.visible = isStandard && !isPowered;
      } else if (object3D.name && object3D.name === "frogBolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.visible = isFrog;
        object3D.rotateY(r);
      } else if (object3D.name && object3D.name === "frogFork") {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
        object3D.visible = isFrog && !isPowered;
        object3D.rotateY(r);
      } else if (object3D.name && object3D.name === "frogTire") {
        object3D.material = app.assetLibrary.getMaterial("rubberGloss");
        object3D.visible = isFrog && !isPowered;
        object3D.rotateY(r);
      } else if (object3D.name && object3D.name === "offroadBolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.visible = isOffroad && !isPowered;
        object3D.rotateY(r);
      } else if (object3D.name && object3D.name === "offroadFork") {
        object3D.material = app.assetLibrary.getMaterial("aluRough");
        object3D.visible = isOffroad && !isPowered;
        object3D.rotateY(r);
      } else if (object3D.name && object3D.name === "offroadTire") {
        object3D.material = app.assetLibrary.getMaterial("rubberGloss");
        object3D.visible = isOffroad && !isPowered;
        object3D.rotateY(r);
      } else if (object3D.name && object3D.name === "offroadHub") {
        object3D.material = app.assetLibrary.getMaterial("aluGloss");
        object3D.visible = isOffroad && !isPowered;
        object3D.rotateY(r);
      }
    });

    this.attachAt(node.knot);
  }
}
export default Caster;
