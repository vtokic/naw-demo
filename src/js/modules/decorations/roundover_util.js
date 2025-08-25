import * as THREE from "three";

/**
 * Finds the center of an inscribed circle within a circular segment defined by a chord.
 * Uses a simplified approach: intersection of a constraint circle and constraint line.
 * Returns the center with maximum value in the specified direction along with tangent points.
 *
 * @param {THREE.Vector3} circleCenter - 3D coordinates of the circle center
 * @param {number} circleRadius - Radius of the main circle
 * @param {THREE.Vector3} pointA - 3D coordinates of point A on the circle (chord endpoint)
 * @param {THREE.Vector3} pointB - 3D coordinates of point B on the circle (chord endpoint)
 * @param {number} inscribedRadius - Radius of the inscribed circles
 * @param {THREE.Vector3} dir - Cardinal direction unit vector (x, y, z, -x, -y, or -z)
 * @returns {Object} Object containing center, chordTangentPoint, arcTangentPoint, and radius
 */
export function arch_roundover(circleCenter, circleRadius, pointA, pointB, inscribedRadius, dir) {
  // Create working vectors to avoid modifying input vectors
  const center = circleCenter.clone();
  const A = pointA.clone();
  const B = pointB.clone();

  // Calculate chord properties
  const chordMidpoint = A.clone().add(B).multiplyScalar(0.5);
  const chordVector = B.clone().sub(A);
  const chordLength = chordVector.length();
  const chordDirection = chordVector.normalize();

  // Calculate perpendicular direction from chord midpoint to circle center
  const toCenter = center.clone().sub(chordMidpoint);
  const projOnChord = toCenter.dot(chordDirection);
  const perpDirection = toCenter.clone().sub(chordDirection.clone().multiplyScalar(projOnChord)).normalize();

  // Calculate segment height (sagitta) for validation
  const distToChord = Math.sqrt(circleRadius * circleRadius - chordLength * 0.5 * (chordLength * 0.5));
  const sagitta = circleRadius - distToChord;

  // Validate that inscribed circles can fit in the segment
  if (inscribedRadius >= sagitta * 0.5) {
    throw new Error("Inscribed radius is too large for the given segment");
  }

  // Find all four possible inscribed circles tangent to chord and main circle arc
  // One constraint circle: radius = (circleRadius - inscribedRadius), centered at main center
  // Two constraint lines: at +inscribedRadius and -inscribedRadius from chord

  const centers = [];
  const constraintRadius = circleRadius - inscribedRadius;
  const lineOffsets = [inscribedRadius, -inscribedRadius];

  for (const lineOffset of lineOffsets) {
    // Calculate constraint line position
    const constraintLinePoint = chordMidpoint.clone().add(perpDirection.clone().multiplyScalar(lineOffset));

    // Find perpendicular distance from main center to constraint line
    const centerToConstraintLine = center.clone().sub(constraintLinePoint);
    const perpDistance = Math.abs(centerToConstraintLine.dot(perpDirection));

    // Check if intersection exists
    if (perpDistance <= constraintRadius) {
      // Calculate intersection offset along chord direction
      const intersectionOffset = Math.sqrt(constraintRadius * constraintRadius - perpDistance * perpDistance);

      // Project main center onto constraint line
      const projectedCenter = center.clone().sub(perpDirection.clone().multiplyScalar(centerToConstraintLine.dot(perpDirection)));

      // Add both intersection points
      centers.push(projectedCenter.clone().add(chordDirection.clone().multiplyScalar(intersectionOffset)));
      centers.push(projectedCenter.clone().sub(chordDirection.clone().multiplyScalar(intersectionOffset)));
    }
  }

  // Select the center with maximum value in the specified direction
  let selectedCenter = centers[0];
  let maxValue = selectedCenter.dot(dir);

  for (let i = 1; i < centers.length; i++) {
    const value = centers[i].dot(dir);
    if (value > maxValue) {
      maxValue = value;
      selectedCenter = centers[i];
    }
  }

  // Calculate tangent points for the selected inscribed circle

  // Chord tangent point: closest point on chord to inscribed center
  const chordTangentPoint = chordMidpoint.clone().add(chordDirection.clone().multiplyScalar(selectedCenter.clone().sub(chordMidpoint).dot(chordDirection)));

  // Arc tangent point: point on main circle arc closest to inscribed center
  const centerToInscribed = selectedCenter.clone().sub(center);
  const arcTangentPoint = center.clone().add(centerToInscribed.clone().normalize().multiplyScalar(circleRadius));

  return {
    center: selectedCenter,
    chordTangentPoint: chordTangentPoint,
    arcTangentPoint: arcTangentPoint,
    radius: inscribedRadius,
    angle: chordTangentPoint.clone().sub(selectedCenter).angleTo(arcTangentPoint.clone().sub(selectedCenter)),
  };
}

/**
 * Finds the center of an inscribed circle at the intersection of two lines.
 * Returns the circle that is tangent to both lines and whose center lies in the specified direction.
 *
 * @param {THREE.Vector3} A - First point on line 1
 * @param {THREE.Vector3} B - Second point on line 1
 * @param {THREE.Vector3} C - First point on line 2
 * @param {THREE.Vector3} D - Second point on line 2
 * @param {number} inscribedRadius - Radius of the inscribed circle
 * @param {THREE.Vector3} dir - Direction unit vector to select the desired circle
 * @returns {Object} Object containing center, line1TangentPoint, line2TangentPoint, and radius
 */
export function line_intersection_roundover(A, B, C, D, inscribedRadius, dir) {
  // Create working vectors
  const pointA = A.clone();
  const pointB = B.clone();
  const pointC = C.clone();
  const pointD = D.clone();

  // Calculate line directions
  const line1Direction = pointB.clone().sub(pointA).normalize();
  const line2Direction = pointD.clone().sub(pointC).normalize();

  // Calculate line normals (perpendicular vectors in the plane)
  // We need to find a consistent plane normal first
  const planeNormal = line1Direction.clone().cross(line2Direction).normalize();
  const line1Normal = line1Direction.clone().cross(planeNormal).normalize();
  const line2Normal = line2Direction.clone().cross(planeNormal).normalize();

  // Find the intersection point of the two lines
  const line1ToLine2 = pointC.clone().sub(pointA);
  const denominator = line1Direction.clone().cross(line2Direction).length();

  const t1 = line1ToLine2.clone().cross(line2Direction).dot(planeNormal) / (denominator * denominator);
  const intersectionPoint = pointA.clone().add(line1Direction.clone().multiplyScalar(t1));

  // Calculate the four possible inscribed circle centers
  // Each circle is at distance = inscribedRadius from both lines
  // This gives us 4 combinations of +/- offsets from each line

  const centers = [];

  // Offset combinations: [line1_offset_sign, line2_offset_sign]
  const offsetCombinations = [
    [1, 1], // +line1Normal, +line2Normal
    [1, -1], // +line1Normal, -line2Normal
    [-1, 1], // -line1Normal, +line2Normal
    [-1, -1], // -line1Normal, -line2Normal
  ];

  for (const [sign1, sign2] of offsetCombinations) {
    // Start from intersection point and offset by radius distance from both lines
    const offset1 = line1Normal.clone().multiplyScalar(sign1 * inscribedRadius);
    const offset2 = line2Normal.clone().multiplyScalar(sign2 * inscribedRadius);

    // The inscribed center is at the intersection of the two offset lines
    // We can solve this by finding where the two offset lines intersect
    const offsetPoint1 = intersectionPoint.clone().add(offset1);
    const offsetPoint2 = intersectionPoint.clone().add(offset2);

    // Direction from offset point 1 to offset point 2
    const offsetVector = offsetPoint2.clone().sub(offsetPoint1);

    // Project this onto the bisector direction to find the actual center
    // The center lies on the angle bisector of the two lines
    const bisectorDirection = line1Direction.clone().add(line2Direction).normalize();

    // Distance along bisector from intersection to inscribed center
    const bisectorDistance = inscribedRadius / Math.sin(Math.acos(line1Direction.dot(line2Direction)) / 2);

    const center = intersectionPoint.clone().add(bisectorDirection.clone().multiplyScalar(sign1 * bisectorDistance));
    centers.push(center);
  }

  // Select the center with maximum value in the specified direction
  let selectedCenter = centers[0];
  let maxValue = selectedCenter.dot(dir);

  for (let i = 1; i < centers.length; i++) {
    const value = centers[i].dot(dir);
    if (value > maxValue) {
      maxValue = value;
      selectedCenter = centers[i];
    }
  }

  // Calculate tangent points for the selected inscribed circle

  // Line 1 tangent point: closest point on line 1 to inscribed center
  const line1TangentPoint = pointA.clone().add(line1Direction.clone().multiplyScalar(selectedCenter.clone().sub(pointA).dot(line1Direction)));

  // Line 2 tangent point: closest point on line 2 to inscribed center
  const line2TangentPoint = pointC.clone().add(line2Direction.clone().multiplyScalar(selectedCenter.clone().sub(pointC).dot(line2Direction)));

  return {
    center: selectedCenter,
    line1TangentPoint: line1TangentPoint,
    line2TangentPoint: line2TangentPoint,
    radius: inscribedRadius,
    angle: line1TangentPoint.clone().sub(selectedCenter).angleTo(line2TangentPoint.clone().sub(selectedCenter)),
  };
}
