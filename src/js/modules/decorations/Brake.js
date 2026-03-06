import("../../typedef");
import * as THREE from "three";
import Decoration from "../Decoration";
import {color, poweredAxle, tubeType} from "../../enum";
import {deg2rad, in2mm, xAxis, yAxis, zAxis} from "../../util";

class Brake extends Decoration {
  /**
   * @todo collect garbage
   * @todo document the `Caster` class
   * @param {App} app Application infrastructure.
   * @param {SplineNode} node node at which the caster will be attached.
   */
  constructor(app, node, node2, seatAngle) {
    super("brake", app);

    this.useModel();

    this.model.traverse((object3D) => {
      if (object3D.isMesh) {
        object3D.castShadow = true;
        object3D.receiveShadow = true;
      }

      const min = app.parameters.rearWheelSpacing.min;
      const max = app.parameters.rearWheelSpacing.max;
      const step = app.parameters.rearWheelSpacing.step;
      const count = app.parameters.rearWheelSpacing.labels.length - 1;
      const n = app.parameters.rearWheelSpacing.imperial;
      const rotationMin = deg2rad(0);
      const rotationMax = deg2rad(60);
      const int = (n - min) / step / count;

      const rotation = int * (rotationMax - rotationMin) + rotationMin;

      const pos = zAxis()
        .multiplyScalar(in2mm(1.75))
        .add(yAxis(-1).applyAxisAngle(zAxis(), rotation).multiplyScalar(35))
        .add(yAxis().multiplyScalar(35));

      if (object3D.name && object3D.name === "brakeBolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.position.set(pos.x, pos.y, pos.z);
      } else if (object3D.name && object3D.name === "brake") {
        // object3D.material = app.assetLibrary.getMaterial("plasticMatte");
        object3D.material = app.assetLibrary.getMaterial(
          "aluSatin",
          color.ANODIZED_BLACK,
        );
        object3D.position.set(pos.x, pos.y, pos.z);
      } else if (object3D.name && object3D.name === "clampBolts") {
        object3D.material = app.assetLibrary.getMaterial("zincSteel");
        object3D.rotateY(-rotation);
      } else if (object3D.name && object3D.name === "clamp") {
        object3D.material = app.assetLibrary.getMaterial(
          "aluSatin",
          color.ANODIZED_BLACK,
        );
        object3D.rotateY(-rotation);
      } else if (object3D.name && object3D.name === "shaft") {
        object3D.material = app.assetLibrary.getMaterial(
          "aluSatin",
          color.ANODIZED_BLACK,
        );
        object3D.position.set(pos.x, pos.y, pos.z);
      }
    });

    // brakeplate offset
    const brakeplateOffset = new THREE.Vector3(0, 35, 35).applyAxisAngle(
      xAxis(),
      seatAngle,
    );

    const coh =
      app.parameters.poweredAxle === poweredAxle.YES
        ? in2mm(-2)
        : app.parameters.centerOfGravity;
    const rwd =
      app.parameters.poweredAxle === poweredAxle.YES
        ? in2mm(24)
        : app.parameters.rearWheelDiameter;

    // wheel circle center
    const wheelCenter = new THREE.Vector3(
      0,
      -(app.parameters.rearSeatHeight - tubeType.THICK / 2) + rwd / 2,
      coh,
    );

    // rear wheel angle causes some offset
    const hubWidth = in2mm(3);
    const wheelOffset = hubWidth / 2 + app.parameters.rearWheelSpacing;
    const clampHeightOffset =
      wheelOffset * Math.tan(app.parameters.rearWheelCamber);
    wheelCenter.add(yAxis(-1).multiplyScalar(clampHeightOffset));

    // calculate intersections
    const circleCenter = new THREE.Vector2(wheelCenter.z, wheelCenter.y);
    const circleRadius = rwd / 2 - in2mm(1);
    const lineStart = new THREE.Vector2(node.knot.z, node.knot.y);
    const lineEnd = new THREE.Vector2(node2.knot.z, node2.knot.y);

    const intersection = this.intersect(
      circleCenter,
      circleRadius,
      lineStart,
      lineEnd,
    );

    // project onto frame
    const frame1 = new THREE.Vector2(node.knot.z, node.knot.x);
    const frame2 = new THREE.Vector2(node2.knot.z, node2.knot.x);
    const x = intersection.x;

    // const diffX = x - node.knot.x;

    this.attachmentPoint = new THREE.Vector3(
      this.getYatX(frame1, frame2, x),
      intersection.y,
      intersection.x,
    );

    this.attachAt(this.attachmentPoint);

    this.model.lookAt(this.attachmentPoint.clone().add(node.getOrientation()));
  }

  intersect(circleCenter, radius, lineStart, lineEnd) {
    // Calculate the direction vector of the line
    const lineDirection = new THREE.Vector2().subVectors(lineEnd, lineStart);

    // Vector from the circle center to the line start point
    const circleToLine = new THREE.Vector2().subVectors(
      lineStart,
      circleCenter,
    );

    // Calculate the quadratic coefficients
    const a = lineDirection.lengthSq();
    const b = 2 * lineDirection.dot(circleToLine);
    const c = circleToLine.lengthSq() - Math.pow(radius, 2);

    // Calculate the discriminant
    const discriminant = Math.pow(b, 2) - 4 * a * c;

    if (discriminant < 0) {
      // No intersection
      return null;
    }

    // Calculate the two possible intersection points
    const t1 = (-b + Math.sqrt(discriminant)) / (2 * a);
    const t2 = (-b - Math.sqrt(discriminant)) / (2 * a);

    // Calculate the coordinates of the intersection points
    const intersectionPoint1 = new THREE.Vector2()
      .copy(lineDirection)
      .multiplyScalar(t1)
      .add(lineStart);
    const intersectionPoint2 = new THREE.Vector2()
      .copy(lineDirection)
      .multiplyScalar(t2)
      .add(lineStart);

    // Return the intersection point with the greatest x-coordinate
    return intersectionPoint1.x > intersectionPoint2.x
      ? intersectionPoint1
      : intersectionPoint2;
  }

  getYatX(point1, point2, xValue) {
    // Calculate the slope (m)
    const slope = (point2.y - point1.y) / (point2.x - point1.x);

    // Calculate the y-intercept (b)
    const yIntercept = point1.y - slope * point1.x;

    // Use the equation of the line to find y for the given x
    const yValue = slope * xValue + yIntercept;

    return yValue;
  }
}
export default Brake;
