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
