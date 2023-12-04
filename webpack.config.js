const path = require("path");
const WebpackShellPluginNext = require("webpack-shell-plugin-next");

module.exports = {
  entry: ["./src/js/main.js"],
  output: {
    filename: "main.js",
    path: path.resolve(__dirname, "dist"),
  },
  devServer: {
    static: path.resolve(__dirname, "dist"),
    port: 8080,
    hot: true,
  },
  watchOptions: {
    ignored: path.resolve(__dirname, "dist/jsdoc"),
  },
  module: {
    rules: [
      {
        test: /\.(md)$/,
        use: [
          {
            loader: "html-loader",
          },
          {
            loader: "markdown-loader",
            options: {},
          },
        ],
      },
      {
        test: /\.(scss)$/,
        use: [
          {
            loader: "style-loader",
          },
          {
            loader: "css-loader",
          },
          {
            loader: "postcss-loader",
            options: {
              postcssOptions: {
                plugins: () => [require("autoprefixer")],
              },
            },
          },
          {
            loader: "sass-loader",
          },
        ],
      },
    ],
  },
  plugins: [
    new WebpackShellPluginNext({
      onDoneWatch: {
        scripts: ['echo "Generating documentation"', "npm run jsdoc"],
        blocking: false,
        parallel: true,
      },
    }),
  ],
};
