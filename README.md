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

Tubes
7 parts (+ 3 mirrors)
23 tube segments (+ 10 mirrors)

- Left/right mainframe tube (6 segments, 4 attachments)
- Seat sling (3 segments)
- Backrest sling (3 segments)
- Left/right backrest riser (2 segments, 2 attachments)
- Axle (1 segment, 2 attachments)
- Left/right axle riser (2 segments, 2 attachments)
- Footrest tube (6 segments, 1 attachment)

Decorations
16+ parts

- Backrest plate (4 variants)
- Left/right backrest hinge (missing model)
- Left/right backrest riser cap (missing model)
- Backrest pillow (missing model)
- Left/right backrest hinge (missing model)
- Hard seat
- Soft seat (missing model)
- Left/right axle riser clamp
- Left/right clothes guard (missing lining)
- Left/right camber tube
- Left/right camber (missing model)
- Left/right wheel (multiple variants, missing models)
- Left/right hoop (missing model)
- Left/right caster and caster-wing (missing cap)
- Left right footrest adjustment clamp (missing model)
- Footrest
