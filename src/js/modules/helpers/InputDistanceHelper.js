import("../../typedef.js");
import * as THREE from "three";
import { deg2rad, xAxis, zAxis } from "../../util.js";
import { config } from "../../config.js";
import { color } from "../../enum.js";

class InputDistanceHelper {
  /**
   * @todo document this
   * @param {String} name
   * @param {THREE.Vector3} position
   * @param {THREE.Vector3} orientation
   * @param {Number} transformOffset
   * @param {App} app
   */
  constructor(name, position, orientation, transformOffset, app, map, mirror = false) {
    this.position = position;
    this.orientation = orientation.clone().normalize();
    this.offset = transformOffset;
    this.stage = app.stage;
    this.brackets = [];
    this.map = map ? map : (n) => n;

    this.material = app.assetLibrary.getMaterial("input");
    const geometry = new THREE.CylinderGeometry(
      app.config.helperThickness / 2,
      app.config.helperThickness / 2,
      1,
      12
    );
    geometry.rotateX(deg2rad(90));
    this.mesh = new THREE.Mesh(geometry, this.material);

    this.group = new THREE.Group();
    this.group.add(this.mesh);

    this.mesh.position.set(position.x, position.y, position.z);
    this.mesh.lookAt(position.clone().add(orientation));

    if (mirror) {
      this.mirrorMesh = this.mesh.clone();
      this.mirrorBrackets = [];
      this.group.add(this.mirrorMesh);
      this.mirrorMesh.scale.set(-1, 1, 1);
      this.mirrorMesh.position.set(-position.x, position.y, position.z);
    }

    this.lastDistance = 1;
    this.nextDistance = 1;

    app.inputHelpers[name] = this;
    app.stage?.inputHelpers.add(this.group);
    app.garbageCollector.rememberObject3D(this.group);

    this.addEndcaps(app);

    app.garbageCollector.rememberDisposable(this);
  }

  set(distance) {
    if (this.map) {
      distance = this.map(distance);
    }

    this.mesh.scale.set(1, 1, distance);
    this.mesh.position.set(
      this.position.x + distance * this.orientation.x * (this.offset - 0.5),
      this.position.y + distance * this.orientation.y * (this.offset - 0.5),
      this.position.z + distance * this.orientation.z * (this.offset - 0.5)
    );

    for (let b in this.brackets) {
      this.setBracket(this.brackets[b], distance);
    }

    if (this.mirrorMesh) {
      this.mirrorMesh.scale.set(-1, 1, distance);
      this.mirrorMesh.position.set(
        -(this.position.x + distance * this.orientation.x * (this.offset - 0.5)),
        this.position.y + distance * this.orientation.y * (this.offset - 0.5),
        this.position.z + distance * this.orientation.z * (this.offset - 0.5)
      );

      for (let b in this.mirrorBrackets) {
        this.setBracket(this.mirrorBrackets[b], distance, -1);
      }
    }

    return this;
  }

  show() {
    if (this.group) {
      this.group.visible = true;
    }
    return this;
  }

  hide() {
    if (this.group) {
      this.group.visible = false;
    }
    return this;
  }

  focus() {
    this.material.color = new THREE.Color(color.HELPER_ACTIVE);
    return this;
  }

  blur() {
    this.material.color = new THREE.Color(color.HELPER_INACTIVE);
    return this;
  }

  addEndcaps(app) {
    this.addEndcap(true, app);
    this.addEndcap(false, app);
  }

  addEndcap(at, app) {
    const orientation = zAxis();
    const geometry = new THREE.SphereGeometry(app.config.helperThickness / 2, 12, 12);
    const endcapSphere = new THREE.Mesh(geometry, this.material);
    this.brackets.push({ at, orientation, mesh: endcapSphere });
    this.group.add(endcapSphere);

    if (this.mirrorMesh) {
      const mirrorEndcap = endcapSphere.clone();
      const mirrorOrientation = orientation.clone();
      mirrorOrientation.x = -mirrorOrientation.x;
      this.mirrorBrackets.push({ at, orientation: mirrorOrientation, mesh: mirrorEndcap });
      this.group.add(mirrorEndcap);
    }

    return this;
  }

  addStartBracket(length, orientation) {
    this.addBracket(0, length, orientation);
    return this;
  }

  addEndBracket(length, orientation) {
    this.addBracket(1, length, orientation);
    return this;
  }

  addBracket(at, length, orientation) {
    const geometry = new THREE.CylinderGeometry(
      config.helperThickness / 2,
      config.helperThickness / 2,
      1,
      8
    );
    geometry.rotateX(deg2rad(90));
    geometry.translate(0, 0, 0.5);
    const bracketMesh = new THREE.Mesh(geometry, this.material);

    this.brackets.push({ at, orientation, mesh: bracketMesh });
    this.group.add(bracketMesh);

    bracketMesh.scale.set(1, 1, length);

    if (this.mirrorMesh) {
      const mirrorBracketMesh = bracketMesh.clone();
      const mirrorOrientation = new THREE.Vector3(-orientation.x, orientation.y, orientation.z);
      this.mirrorBrackets.push({ at, orientation: mirrorOrientation, mesh: mirrorBracketMesh });
      this.group.add(mirrorBracketMesh);
    }

    return this;
  }

  setBracket(bracket, distance, dir = 1) {
    let position;
    if (bracket.at) {
      position = this.mesh.position
        .clone()
        .add(
          new THREE.Vector3(
            (distance / 2) * this.orientation.x,
            (distance / 2) * this.orientation.y,
            (distance / 2) * this.orientation.z
          )
        );
    } else {
      position = this.mesh.position
        .clone()
        .add(
          new THREE.Vector3(
            (-distance / 2) * this.orientation.x,
            (-distance / 2) * this.orientation.y,
            (-distance / 2) * this.orientation.z
          )
        );
    }
    bracket.mesh.position.set(dir * position.x, position.y, position.z);
    bracket.mesh.lookAt(
      new THREE.Vector3(dir * position.x, position.y, position.z).add(bracket.orientation)
    );
  }
}

export default InputDistanceHelper;
