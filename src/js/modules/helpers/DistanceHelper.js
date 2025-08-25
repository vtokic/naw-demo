import("../../typedef.js");
import * as THREE from "three";
import {assert, deg2rad, mm2in, xAxis, yAxis, zAxis} from "../../util.js";
import {Text} from "troika-three-text";

class DistanceHelper {
  /**
   *
   * @param {Boolean} use If true, the distance helper will be created. If false, it will not be created.
   * @param {THREE.Vector3[]} points
   * @param {Number} color
   * @param {Number} bracketSize
   * @param {Number} bracketExtensionSize
   * @param {THREE.Vector3} bracketOrientation
   * @param {App} app
   * @param {String} testName
   * @param {*} testValue
   * @param {THREE.Vector3} projectionVec
   */
  constructor(
    use,
    points,
    color,
    bracketSize,
    bracketExtensionSize,
    bracketOrientation,
    app,
    testName,
    testValue,
    groupName = false,
    displayUnit = `"`
  ) {
    if (!use) {
      return;
    }

    this.testName = testName;
    this.testValue = testValue;
    this.displayUnit = displayUnit;
    this.app = app;

    if (app.config.debug && app.config.distanceHelpers) {
      this.group = new THREE.Group();
      color = 0x666666;
      // color = 0x0097f6;

      if (typeof testValue !== "undefined") {
        assert(
          testName,
          () => {
            if (
              Math.abs(
                points[0].distanceTo(points[points.length - 1]) - testValue
              ) > 0.01
            ) {
              color = 0xff0000;
            }
            return points[0].distanceTo(points[points.length - 1]);
          },
          testValue,
          0.01
        );
      }

      this.projectionVec = points[0]
        .clone()
        .sub(points[1])
        .cross(bracketOrientation)
        .normalize();
      this.bracketOrientation = bracketOrientation.clone().normalize();

      this.material = app.assetLibrary.getMaterial("splineLine", 0x000000);
      // this.material.color = new THREE.Color(color);
      this.material.color = new THREE.Color(0x000000);
      this.material.transparent = true;
      this.material.opacity = 0.2;

      this.bracketMaterial = app.assetLibrary.getMaterial(
        "splineLine",
        0x000000
      );
      // this.bracketMaterial.color = new THREE.Color(color);
      this.bracketMaterial.color = new THREE.Color(0x000000);
      this.bracketMaterial.transparent = true;
      this.bracketMaterial.opacity = 0.8;

      this.arrowMaterial = app.assetLibrary.getMaterial("splineLine", 0x000000);
      this.arrowMaterial.color = new THREE.Color(0x000000);
      this.arrowMaterial.transparent = false;

      this.bracketExtensionMaterial = app.assetLibrary.getMaterial(
        "splineNodeLine",
        0x000000
      );
      this.bracketExtensionMaterial.color = new THREE.Color(0x000000);
      // this.bracketExtensionMaterial.color = new THREE.Color(color);
      this.bracketExtensionMaterial.transparent = true;
      this.bracketExtensionMaterial.opacity = 0.5;
      (this.bracketExtensionMaterial.dashSize = 10),
        (this.bracketExtensionMaterial.gapSize = 5),
        this.bar(points[0], points[points.length - 1]);
      for (let point of points) {
        this.bracket(point, bracketSize, bracketOrientation);
        this.bracketExtension(
          point,
          bracketSize,
          bracketExtensionSize,
          bracketOrientation
        );
      }

      if (groupName) {
        //        console.trace(`Distance helper ${testName} added to ${groupName}`, app.stage[groupName + "Group"]);
        app.stage[groupName + "Group"].add(this.group);
        app.stage?.debug.add(this.group.clone());
      } else {
        app.stage?.debug.add(this.group);
        //         console.trace(`Distance helper ${testName} added to debug`, app.stage.debug);
      }
      app.garbageCollector.rememberObject3D(this.group);
    }
  }

  /**
   *
   * @param {THREE.Vector3} point1
   * @param {THREE.Vector3} point2
   */
  bar(point1, point2) {
    const arrowAngle = deg2rad(5);
    const arrowLen = 25;

    // keep at least 1 arrow length distance between the arrows
    let narrow = false;
    if (point1.distanceTo(point2) < arrowLen * 3) {
      // if there is not enough space we'll place the arrows on the outside of the bracket
      narrow = true;
    }

    // find midpoint between the two points

    const narrowAnchorOffset = point2
      .clone()
      .sub(point1)
      .normalize()
      .multiplyScalar(20);

    const midPoint = narrow
      ? point2.clone().add(narrowAnchorOffset)
      : point1.clone().add(point2).multiplyScalar(0.5);

    // make the main line
    const geometry = new THREE.BufferGeometry().setFromPoints([point1, point2]);
    const mesh = new THREE.Line(geometry, this.material);
    mesh.computeLineDistances();
    this.add(mesh);

    // make a text label at the midpoint
    const myText = new Text();

    // Set properties to configure:
    myText.anchorX = narrow ? "left" : "center";
    myText.anchorY = "110%";
    //myText.text = `${mm2in(point1.distanceTo(point2)).toFixed(2)}" (${this.testName || ""})`;
    myText.text = `${parseFloat(mm2in(point1.distanceTo(point2)).toFixed(2))}${
      this.displayUnit
    }`;
    myText.fontSize = 24;
    myText.position.copy(midPoint).add(new THREE.Vector3(0, 0, 0));
    myText.color = 0x888888;

    mesh.add(myText);
    myText.sync();
    myText.addEventListener("synccomplete", () => {
      // this.app.stage.render();
      // this.app.stage.renderOrthographicCameras();
    });

    this.app.garbageCollector.addListener({
      target: this.app.stage,
      event: "beforeRender",
      listener: (e) => {
        // Copy camera's rotation to make text parallel to camera orientation
        myText.rotation.copy(this.app.stage.camera.rotation);
        const barDirection = point1.clone().sub(point2).normalize();

        if (this.app.stage.useOrthographicCamera) {
          switch (this.app.stage.useOrthographicCamera) {
            case 1: // front
              myText.rotation.copy(
                this.app.stage.frontOrthographicCamera.rotation
              );
              myText.rotateZ(Math.atan2(barDirection.y, barDirection.x));
              break;
            case 2: // side
              myText.rotation.copy(
                this.app.stage.sideOrthographicCamera.rotation
              );
              myText.rotateZ(
                Math.atan2(barDirection.y, barDirection.z) + Math.PI
              );
              break;
            case 3: // top
              myText.rotation.copy(
                this.app.stage.topOrthographicCamera.rotation
              );
              myText.rotateZ(Math.atan2(barDirection.z, barDirection.x));
              break;
          }
        }

        myText.sync();
      },
    });

    const baseLineVector = point2.clone().sub(point1);
    const lineVector = baseLineVector
      .clone()
      .normalize()
      .multiplyScalar(arrowLen);
    lineVector.applyAxisAngle(this.projectionVec, arrowAngle);

    const arrow1Point2 = point1.clone().add(lineVector);

    // make arrow wings around the normal

    const arrow1 = new THREE.BufferGeometry().setFromPoints([
      point1,
      arrow1Point2,
    ]);
    const arrowMesh1 = new THREE.Line(arrow1, this.arrowMaterial);
    arrowMesh1.computeLineDistances();
    this.add(arrowMesh1);

    lineVector.applyAxisAngle(
      this.projectionVec.clone().negate(),
      2 * arrowAngle
    ); // Rotate the other way
    const arrow2Point2 = point1.clone().add(lineVector);

    const arrow2 = new THREE.BufferGeometry().setFromPoints([
      point1,
      arrow2Point2,
    ]);
    const arrowMesh2 = new THREE.Line(arrow2, this.arrowMaterial);
    arrowMesh2.computeLineDistances();
    this.add(arrowMesh2);

    // Rotate back to the original direction
    lineVector.applyAxisAngle(this.projectionVec, arrowAngle);

    // make arrow wings around the bracket orientation
    lineVector.applyAxisAngle(this.bracketOrientation, arrowAngle);

    const arrow3Point2 = point1.clone().add(lineVector);
    const arrow3 = new THREE.BufferGeometry().setFromPoints([
      point1,
      arrow3Point2,
    ]);
    const arrowMesh3 = new THREE.Line(arrow3, this.arrowMaterial);
    arrowMesh3.computeLineDistances();
    this.add(arrowMesh3);

    lineVector.applyAxisAngle(
      this.bracketOrientation.clone().negate(),
      2 * arrowAngle
    ); // Rotate the other way

    const arrow4Point2 = point1.clone().add(lineVector);
    const arrow4 = new THREE.BufferGeometry().setFromPoints([
      point1,
      arrow4Point2,
    ]);
    const arrowMesh4 = new THREE.Line(arrow4, this.arrowMaterial);
    arrowMesh4.computeLineDistances();
    this.add(arrowMesh4);

    if (narrow) {
      // move the arrows to the other end of the line
      arrowMesh1.position.add(baseLineVector);
      arrowMesh2.position.add(baseLineVector);
      arrowMesh3.position.add(baseLineVector);
      arrowMesh4.position.add(baseLineVector);
    }

    // rotate back to the original direction
    lineVector.applyAxisAngle(this.bracketOrientation, arrowAngle); // Rotate back to the original direction

    // Now do the same for the other end of the line

    lineVector.applyAxisAngle(this.projectionVec, Math.PI); // flip 180

    lineVector.applyAxisAngle(this.projectionVec, arrowAngle);

    const arrow5Point2 = point2.clone().add(lineVector);
    const arrow5 = new THREE.BufferGeometry().setFromPoints([
      point2,
      arrow5Point2,
    ]);
    const arrowMesh5 = new THREE.Line(arrow5, this.arrowMaterial);
    arrowMesh5.computeLineDistances();
    this.add(arrowMesh5);

    lineVector.applyAxisAngle(
      this.projectionVec.clone().negate(),
      2 * arrowAngle
    ); // Rotate the other way

    const arrow6Point2 = point2.clone().add(lineVector);
    const arrow6 = new THREE.BufferGeometry().setFromPoints([
      point2,
      arrow6Point2,
    ]);
    const arrowMesh6 = new THREE.Line(arrow6, this.arrowMaterial);
    arrowMesh6.computeLineDistances();
    this.add(arrowMesh6);

    // Rotate back to the original direction
    lineVector.applyAxisAngle(this.projectionVec, arrowAngle);

    // make arrow wings around the bracket orientation
    lineVector.applyAxisAngle(this.bracketOrientation, arrowAngle);

    const arrow7Point2 = point2.clone().add(lineVector);
    const arrow7 = new THREE.BufferGeometry().setFromPoints([
      point2,
      arrow7Point2,
    ]);
    const arrowMesh7 = new THREE.Line(arrow7, this.arrowMaterial);
    arrowMesh7.computeLineDistances();
    this.add(arrowMesh7);

    lineVector.applyAxisAngle(
      this.bracketOrientation.clone().negate(),
      2 * arrowAngle
    ); // Rotate the other way

    const arrow8Point2 = point2.clone().add(lineVector);
    const arrow8 = new THREE.BufferGeometry().setFromPoints([
      point2,
      arrow8Point2,
    ]);
    const arrowMesh8 = new THREE.Line(arrow8, this.arrowMaterial);
    arrowMesh8.computeLineDistances();
    this.add(arrowMesh8);

    if (narrow) {
      baseLineVector.applyAxisAngle(this.bracketOrientation, Math.PI); // flip 180
      // move the arrows to the other end of the line
      arrowMesh5.position.add(baseLineVector);
      arrowMesh6.position.add(baseLineVector);
      arrowMesh7.position.add(baseLineVector);
      arrowMesh8.position.add(baseLineVector);
    }
  }

  /**
   *
   * @param {THREE.Vector3} point
   * @param {Number} size
   * @param {THREE.Vector3} orientation
   */
  bracket(point, size, orientation) {
    const length = orientation.clone().normalize().multiplyScalar(size);
    const overshoot = orientation
      .clone()
      .normalize()
      .multiplyScalar(5)
      .negate();
    const geometry = new THREE.BufferGeometry().setFromPoints([
      point.clone().add(overshoot),
      point.clone().add(length),
    ]);
    const mesh = new THREE.Line(geometry, this.bracketMaterial);
    mesh.computeLineDistances();
    this.add(mesh);
  }

  /**
   *
   * @param {THREE.Vector3} point
   * @param {Number} size
   * @param {THREE.Vector3} orientation
   */
  bracketExtension(point, size, extensionSize, orientation) {
    const offset = orientation.clone().normalize().multiplyScalar(size);
    const overshoot = orientation.clone().normalize().multiplyScalar(5);
    const length = orientation
      .clone()
      .normalize()
      .multiplyScalar(extensionSize);
    const geometry = new THREE.BufferGeometry().setFromPoints([
      point.clone().add(offset).add(overshoot),
      point.clone().add(offset).add(length),
    ]);
    const mesh = new THREE.Line(geometry, this.bracketExtensionMaterial);
    mesh.computeLineDistances();
    this.add(mesh);
  }

  /**
   *
   * @param {THREE.Mesh} mesh
   */
  add(mesh) {
    mesh.computeLineDistances();
    this.group.add(mesh);
  }
}
export default DistanceHelper;
