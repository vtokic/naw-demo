# Paradox wheelchair configurator

Basic frontend framework from [Bootstrap & Webpack](https://getbootstrap.com/docs/5.2/getting-started/webpack/)
extended with [three.js](https://threejs.org/) and [jQuery](https://jquery.com/)

## Initial Setup

### Global dependencies

[jsDoc](https://jsdoc.app/)

```
npm install -g jsdoc
```

### Project dependencies

```
npm install
```

## Scripts

### Development environment

`webpack-dev-server`, served on [http://localhost:8080/](http://localhost:8080/)

```
npm run dev
```

### Deployment

Write project to 'dist/'.

```
npm run build
```

### Documentation

Project documentation is written to 'dist/jsdoc' (in dev environment: [http://localhost:8080/jsdoc](http://localhost:8080/jsdoc))

Documentation is automatically generated whenever files are emitted (both in "dev" and "build" context);

If this turns out to be too slow at some point, remove the following lines from `webpack.config.js`

```
  // in module.exports.plugins
    new WebpackShellPluginNext({
      onDoneWatch: {
        scripts: ['echo "Generating documentation"', "npm run jsdoc"],
        blocking: false,
        parallel: true,
      },
    }),
```

# Parts documentation

## Structural Components (Tubes)

These are the main tubular frame components that form the wheelchair structure:

### Primary Tubes (10 parts)

- **MainFrame** (`MainFrame.js`) - Main structural frame with spline-based geometry
- **SeatSling** (`SeatSling.js`) - Seat support structure
- **BackrestSling** (`BackrestSling.js`) - Backrest support structure
- **BackrestRiser** (`BackrestRiser.js`) - Vertical backrest supports (left/right mirrored)
- **CamberRiser** (`CamberRiser.js`) - Wheel camber adjustment tubes (left/right mirrored)
- **CamberTube** (`CamberTube.js`) - Horizontal camber connection tube
- **FootrestFrame** (`FootrestFrame.js`) - Footrest support structure
- **HingeBar** (`HingeBar.js`) - Connecting bar for backrest hinges
- **SupportFrame** (`SupportFrame.js`) - Additional structural support (conditional)
- **SeatPlate** (`SeatPlate.js`) - Seat platform/plate

## Decorations & Attachments (18 parts)

These are non-structural components that attach to the main frame:

### Functional Attachments

- **Brake** (`Brake.js`) - Brake mechanism with multiple attachment points
- **Caster** (`Caster.js`) - Front caster wheels with wing attachments
- **Wheel** (`Wheel.js`) - Rear wheels with multiple variants
- **Hinge** (`Hinge.js`) - Backrest folding hinges
- **Lapstacker** (`Lapstacker.js`) - Lap belt attachment system
- **AntiTipper** (`AntiTipper.js`) - Safety anti-tip mechanism
- **Footrest** (`Footrest.js`) - Footrest platform

### Structural Attachments

- **MainFrameExtension** (`MainFrameExtension.js`) - Frame extension components
- **TubeClamp** (`TubeClamp.js`) - Tube connection clamps
- **CamberRiserClamp** (`CamberRiserClamp.js`) - Camber riser attachment clamps
- **CamberTubeClamp** (`CamberTubeClamp.js`) - Camber tube connection clamps
- **BackrestClamp** (`BackrestClamp.js`) - Backrest attachment clamps

### Accessories & Hardware

- **ClothesGuard** (`ClothesGuard.js`) - Wheel clothing guards
- **Handle** (`Handle.js`) - Push handles
- **Backrest** (`Backrest.js`) - Backrest cushioning/support
- **Endcap** (`Endcap.js`) - Tube end caps
- **Bolt** (`Bolt.js`) - Hardware bolts and fasteners

## Assembly Architecture

### Mirroring Strategy

Most components are generated for the left side and then mirrored for the right side using Three.js scaling (`scale.set(-1, 1, 1)`). Special handling is implemented for asymmetrical elements like lapstacker buckles.

### Conditional Components

- **SupportFrame**: Only visible when seat width ≥ threshold OR seat depth + extension ≥ threshold OR explicitly enabled
- **Lapstacker**: Only attached when lapstacker parameter is enabled
- **SeatPlate**: Rendering varies based on hard/soft seat type
- there are various other elements that are conditionally generated or conditionally visible (dev note)

### Attachment Points

Components attach to specific nodes along tube splines:

- **Brake**: Attaches to main frame seat depth nodes
- **Caster**: Attaches to main frame leg extension nodes
- **Hinge**: Attaches to main frame origin with seat angle tilt
- **Wheels**: Positioned based on camber and wheel parameters
- there are various attachment points on the wheelchair which are mostly spline nodes themselves or calculated relative to spline nodes (dev note)
