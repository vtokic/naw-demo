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

# Parts

## Pipes

### Left mainframe tube

#### Position

Inputs:

- seat width
- seat rear height
- seat front height

#### Parametric Lengths

**Seat length**

Inputs:

- thigh length
- tangent of taper angle
- taper bend arc-length

Outputs:

- direction
- length

**Leg length**

Inputs:

- shin length
- seat rear height
- seat front height
- tangent of angle to ground
- leg to ground arc-length

Outputs:

- direction
- length

#### Parametric arcs

**Taper bend arc**

Inputs:

- seat taper

Outputs:

- arc length
- arc start attachment
- arc end attachment
- arc midpoint (for arcs longer than 90°)

**Leg to ground arc**

Inputs:

- seat rear height
- seat front height
- angle to ground

Outputs:

- arc length
- arc start attachment
- arc end attachment
- arc midpoint (for arcs longer than 90°)

**decorations**

- Tube segment with attachment holes -
  _fixed attachment_

- caster assembly -
  _parametric attachment_

### right mainframe tube (mirror of left mainframe tube)

### seat sling

### backrest sling

### left backrest riser

### right backrest riser

### axle

### left axle riser

### right axle riser

### footrest tube
