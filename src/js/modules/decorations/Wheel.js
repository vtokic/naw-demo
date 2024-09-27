import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import { color, tubeType } from "../../enum";
import { deg2rad, in2mm, xAxis, zAxis } from "../../util";

class Wheel extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Wheel` class
   * @todo rewrite copypasta
   * @param {App} app Application infrastructure.
   */
  constructor(app, dir) {
    super("wheel", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
        object3D.material.side = THREE.FrontSide;
      }

      if (app.parameters.includeRearWheels) {
        if (object3D.name && object3D.name === "axle") {
          object3D.material = app.assetLibrary.getMaterial("zincSteel");
        } else if (object3D.name && object3D.name === "bearing") {
          object3D.material = app.assetLibrary.getMaterial("zincSteel");
        } else if (object3D.name && object3D.name === "bolts") {
          object3D.material = app.assetLibrary.getMaterial("zincSteel");
        } else if (object3D.name && object3D.name === "brackets") {
          object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
        } else if (object3D.name && object3D.name === "handrim_oblong") {
          object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
          object3D.visible = !!+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "handrim_oblong_strips") {
          object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
          object3D.visible = !!+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "handrim_round") {
          object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
          object3D.visible = !+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "handrim_round_strips") {
          object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
          object3D.visible = !+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "hub") {
          object3D.material = app.assetLibrary.getMaterial("aluGloss");
        } else if (object3D.name && object3D.name === "hubcap") {
          object3D.material = app.assetLibrary.getMaterial("aluGloss");
        } else if (object3D.name && object3D.name === "nipples") {
          object3D.material = app.assetLibrary.getMaterial("aluGloss");
        } else if (object3D.name && object3D.name === "rim") {
          object3D.material = app.assetLibrary.getMaterial("aluSatin", color.ANODIZED_BLACK);
        } else if (object3D.name && object3D.name === "spokes") {
          object3D.material = app.assetLibrary.getMaterial("aluGloss");
        } else if (object3D.name && object3D.name === "tire") {
          object3D.material = app.assetLibrary.getMaterial("rubberMatte");
          object3D.visible = false;
          object3D.visible = true;
          if (dir === -1) {
            object3D.rotateY(deg2rad(180));
            object3D.position.x -= 0.0005;
          }
        } else if (object3D.name && object3D.name === "tire2") {
          object3D.material = app.assetLibrary.getMaterial("rubberMatte");
          object3D.visible = true;
          object3D.visible = false;
          if (dir === -1) {
            object3D.rotateY(deg2rad(180));
            object3D.position.x += 0.002;
          }
        }
      } else {
        object3D.material = app.assetLibrary.getMaterial("silouette");

        if (object3D.name && object3D.name === "handrim_oblong") {
          object3D.visible = !!+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "handrim_oblong_strips") {
          object3D.visible = !!+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "handrim_round") {
          object3D.visible = !+app.parameters.handrimType;
        } else if (object3D.name && object3D.name === "handrim_round_strips") {
          object3D.visible = !+app.parameters.handrimType;
        }
      }
    });

    const wheelsize = (975 / in2mm(24)) * app.parameters.rearWheelDiameter;
    this.model.scale.set(975, wheelsize, wheelsize);

    this.model.rotateZ((app.parameters.rearWheelCamber + deg2rad(180)) * dir);

    const hubWidth = in2mm(3);
    const axle = new THREE.Vector3(
      (+app.parameters.rearSeatWidth + hubWidth) / 2 + app.parameters.rearWheelSpacing - 10,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + app.parameters.rearWheelDiameter / 2,
      app.parameters.centerOfGravity
    );
    this.attachAt(axle);
  }
}
export default Wheel;
