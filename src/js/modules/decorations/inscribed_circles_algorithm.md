# Inscribed Circles in Circular Segment Algorithm

## Overview

This algorithm finds the centers of two inscribed circles within a circular segment. A circular segment is the region between a chord (straight line connecting two points on a circle) and the arc of the circle. The inscribed circles are positioned to be tangent to both the chord and the circular arc, creating rounded corners for the segment.

## Inputs

- **Circle Center**: 3D coordinates of the main circle's center
- **Circle Radius**: Radius of the main circle
- **Point A**: 3D coordinates of one endpoint of the chord (on the circle)
- **Point B**: 3D coordinates of the other endpoint of the chord (on the circle)
- **Inscribed Radius**: Radius of the smaller circles we want to fit inside the segment

## Step-by-Step Algorithm (Simplified Approach)

### Step 1: Calculate Chord Properties

1. **Find the chord midpoint**: Average the positions of points A and B
2. **Calculate chord vector**: Vector from point A to point B
3. **Measure chord length**: Distance between points A and B
4. **Get chord direction**: Normalize the chord vector to unit length

### Step 2: Establish Coordinate System

1. **Find perpendicular direction**:
   - Calculate vector from chord midpoint to circle center
   - Remove the component along the chord direction
   - Normalize to get the perpendicular direction (points toward the arc)

### Step 3: Validate Feasibility

1. **Calculate distance to chord**: Use Pythagorean theorem
   - Distance from circle center to chord = √(circle_radius² - (chord_length/2)²)
2. **Calculate sagitta (segment height)**:
   - Sagitta = circle_radius - distance_to_chord
3. **Check if inscribed circles can fit**:
   - If inscribed_radius ≥ sagitta/2, the circles are too big
   - Throw error if impossible

### Step 4: Define Constraint Geometry

The inscribed circles must satisfy two conditions:

1. **Tangent to chord**: Distance from inscribed center to chord = inscribed_radius
2. **Tangent to arc**: Distance from inscribed center to main circle center = (circle_radius - inscribed_radius)

This creates two geometric constraints:

- **Constraint Circle**: Circle around main center with radius = (circle_radius - inscribed_radius)
- **Constraint Line**: Line parallel to chord, at distance = inscribed_radius from chord (toward the arc)

### Step 5: Find Intersection Points

1. **Calculate constraint line position**:

   - Start from chord midpoint
   - Move distance = inscribed_radius along perpendicular direction (toward arc)
   - This gives us the constraint line passing through this point, parallel to the chord

2. **Find circle-line intersections**:
   - The constraint circle (radius = circle_radius - inscribed_radius) around the main center
   - The constraint line (parallel to chord, distance = inscribed_radius from chord)
   - These intersect at exactly two points, which are our inscribed circle centers

### Step 6: Calculate Final Positions

1. **Project main center onto constraint line**:

   - Find the point on the constraint line closest to the main circle center

2. **Calculate intersection distance**:

   - Distance from main center to constraint line
   - Use Pythagorean theorem: intersection_offset = √(constraint_radius² - perpendicular_distance²)

3. **Position the centers**:
   - Start from the projected main center position on the constraint line
   - Move equal distances in opposite directions along the chord direction
   - Center 1 = projected_center + (chord_direction × intersection_offset)
   - Center 2 = projected_center - (chord_direction × intersection_offset)

## Alternative Approach (Original Complex Method)

The original implementation used a more complex approach:

1. **Define constraint surfaces**:

   - Plane parallel to chord at distance = inscribed_radius
   - Sphere around main center with radius = (circle_radius - inscribed_radius)

2. **Find intersection**:

   - Where the plane and sphere intersect forms a circle
   - The inscribed centers lie on this intersection circle

3. **Select positions**:
   - Choose the two points on the intersection circle that are symmetric about the perpendicular bisector of the chord

## Simplified Geometric Insight

The key insight is that this is fundamentally a **circle-line intersection problem**:

- **Circle**: Radius = (main_radius - inscribed_radius), centered at the main circle center
- **Line**: Parallel to the chord, at distance = inscribed_radius from the chord (toward the arc)

This constraint circle represents all possible positions where an inscribed circle of the given radius would be tangent to the main circle's arc. The constraint line represents all possible positions where an inscribed circle would be tangent to the chord.

The intersection of these two constraints gives us exactly the two positions we need!

## Key Mathematical Concepts

- **Tangency**: A circle is tangent to a line when it touches the line at exactly one point
- **Sagitta**: The height of a circular segment (distance from chord to arc at the midpoint)
- **Perpendicular Bisector**: A line that passes through the midpoint of a segment and is perpendicular to it
- **Projection**: Reducing a 3D problem to 2D by projecting onto a plane
- **Constraint Intersection**: Finding points that satisfy multiple geometric conditions simultaneously

## Error Cases

1. **Inscribed radius too large**: When the inscribed circles don't fit in the segment
2. **No intersection**: When the geometric constraints have no solution (usually due to invalid input parameters)
3. **Degenerate cases**: When points A and B are the same, or when the chord passes through the circle center

## Applications

This algorithm is useful for:

- Creating rounded corners on geometric shapes
- Filleting edges in CAD applications
- Generating smooth transitions in 3D modeling
- Creating decorative elements with consistent curvature
