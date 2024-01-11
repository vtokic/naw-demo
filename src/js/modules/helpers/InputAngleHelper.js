import("../../typedef.js");
import * as THREE from "three";
import { deg2rad, origin, rad2deg, xAxis, yAxis, zAxis } from "../../util.js";
import { config } from "../../config.js";
import VectorHelper from "./VectorHelper.js";

class InputAngleHelper {
  /**
   * @todo document this
   * @param {String} name
   * @param {THREE.Vector3} position
   * @param {THREE.Vector3} base
   * @param {Number} orientation
   * @param {Number} length
   * @param {App} app
   * @param {Boolean} mirror
   */
  constructor(name, position, base, orientation, length, radius, app, map, mirror = false) {
    this.app = app;
    this.position = position;
    this.base = base;
    this.orientation = orientation;
    this.length = length;
    this.radius = radius;
    this.mirror = mirror;
    this.map = map ? map : (n) => n;

    this.stage = app.stage;
    this.group = new THREE.Group();

    this.material = app.assetLibrary.getMaterial("input");
    const geometry = new THREE.CylinderGeometry(
      config.helperThickness / 2,
      config.helperThickness / 2,
      length,
      12
    );
    geometry.rotateX(deg2rad(90));
    geometry.translate(0, 0, length / 2);
    this.baseMesh = new THREE.Mesh(geometry, this.material);
    this.baseMesh.position.set(position.x, position.y, position.z);
    this.group.add(this.baseMesh);

    this.armMesh = this.baseMesh.clone();
    this.group.add(this.armMesh);

    const arcGeometry = new THREE.CircleGeometry(this.radius, 12, 0, 1);
    this.arcMesh = new THREE.Mesh(arcGeometry, this.material);
    this.arcMesh.position.set(position.x, position.y, position.z);

    this.arcMesh.lookAt(position.clone().add(base));
    // this.arcMesh.rotateOnAxis(base, orientation);
    this.arcMesh.rotateOnWorldAxis(base, orientation);
    this.group.add(this.arcMesh);

    if (mirror) {
      const mirrorPosition = new THREE.Vector3(-position.x, position.y, position.z);

      this.mirrorBaseMesh = this.baseMesh.clone();
      this.mirrorBaseMesh.scale.set(-1, 1, 1);
      this.mirrorBaseMesh.position.copy(mirrorPosition);
      this.group.add(this.mirrorBaseMesh);

      this.mirrorArmMesh = this.mirrorBaseMesh.clone();
      this.group.add(this.mirrorArmMesh);

      this.mirrorArcMesh = this.arcMesh.clone();
      this.mirrorArcMesh.scale.set(-1, 1, 1);
      this.mirrorArcMesh.position.copy(mirrorPosition);

      const mirrorBase = new THREE.Vector3(-base.x, base.y, base.z);
      this.mirrorArcMesh.lookAt(mirrorPosition.clone().add(mirrorBase));
      // this.mirrorArcMesh.rotateOnAxis(mirrorBase, -orientation);
      this.mirrorArcMesh.rotateOnWorldAxis(mirrorBase, -orientation);

      this.group.add(this.mirrorArcMesh);
    }

    app.inputHelpers[name] = this;
    app.stage?.inputHelpers.add(this.group);
    app.garbageCollector.rememberObject3D(this.group);
    this.addEndcap();

    app.garbageCollector.rememberDisposable(this);
  }

  set(angle) {
    if (this.map) {
      angle = this.map(angle);
    }

    const rotationAxis = this.arcMesh
      .localToWorld(xAxis())
      .add(this.position.clone().negate())
      .normalize();

    this.baseMesh.lookAt(this.position.clone().add(this.base));

    this.armMesh.lookAt(this.position.clone().add(this.base));
    this.armMesh.rotateOnWorldAxis(rotationAxis, angle);

    new VectorHelper(this.base.clone().multiplyScalar(100), this.position, 0x882222, this.app);
    new VectorHelper(rotationAxis.clone().multiplyScalar(100), this.position, 0x99ff00, this.app);
    new VectorHelper(
      rotationAxis.clone().cross(this.base).multiplyScalar(100),
      this.position,
      0x0099ff,
      this.app
    );

    const arcGeometry = new THREE.CircleGeometry(
      this.radius,
      Math.round(rad2deg(angle) / 10),
      0,
      angle
    );
    arcGeometry.rotateY(deg2rad(90)).rotateX(deg2rad(180));
    this.arcMesh.geometry.copy(arcGeometry);

    if (this.mirror) {
      const mirrorRotationAxis = new THREE.Vector3(-rotationAxis.x, rotationAxis.y, rotationAxis.z);
      const mirrorPosition = new THREE.Vector3(-this.position.x, this.position.y, this.position.z);
      const mirrorBase = new THREE.Vector3(-this.base.x, this.base.y, this.base.z);

      this.mirrorBaseMesh.lookAt(mirrorPosition.clone().add(mirrorBase));
      this.mirrorArmMesh.lookAt(mirrorPosition.clone().add(mirrorBase));

      this.mirrorArmMesh.rotateOnWorldAxis(mirrorRotationAxis, -angle);

      this.mirrorArcMesh.geometry.copy(arcGeometry);
    }

    return this;
  }

  addEndcap() {
    const geometry = new THREE.SphereGeometry(config.helperThickness / 2, 12, 12);
    const endcapSphere = new THREE.Mesh(geometry, this.material);
    this.group.add(endcapSphere);
    endcapSphere.position.copy(this.position);

    if (this.mirrorBaseMesh) {
      const mirrorEndcap = endcapSphere.clone();
      this.group.add(mirrorEndcap);
      mirrorEndcap.position.set(-this.position.x, this.position.y, this.position.z);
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
    // this.material.color = new THREE.Color(0x0d6efd);
    this.material.color = new THREE.Color(0x0d6efd);
    return this;
  }

  blur() {
    this.material.color = new THREE.Color(0xffffff);
    // this.material.color = new THREE.Color(0x0d6efd);
    return this;
  }
}

export default InputAngleHelper;
