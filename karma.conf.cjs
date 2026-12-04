/* ============================================================
   Configuración de Karma (ejecutor) + Jasmine (framework de pruebas)
   - webpack + babel transpilan JSX para el navegador.
   - babel-plugin-istanbul instrumenta src/ para medir cobertura.
   - Se ejecuta en Chrome Headless (sin ventana).
   ============================================================ */
const path = require("path");

// Si no hay Chrome instalado, se usa el Chromium de Playwright (CI / contenedores)
if (!process.env.CHROME_BIN) {
  try { process.env.CHROME_BIN = require("playwright").chromium.executablePath(); } catch (e) { /* usa Chrome local */ }
}

module.exports = function (config) {
  config.set({
    frameworks: ["jasmine", "webpack"],
    files: [
      "tests/helpers/setup.js",
      { pattern: "tests/**/*.spec.js", watched: false },
      { pattern: "tests/**/*.spec.jsx", watched: false },
      { pattern: "public/img/*", watched: false, included: false, served: true }
    ],
    proxies: { "/img/": "/base/public/img/" },
    preprocessors: {
      "tests/**/*.js": ["webpack"],
      "tests/**/*.jsx": ["webpack"]
    },
    webpack: {
      mode: "development",
      devtool: "inline-source-map",
      resolve: { extensions: [".js", ".jsx"] },
      module: {
        rules: [
          // package.json usa "type": "module": permite imports sin extensión
          { test: /\.m?jsx?$/, resolve: { fullySpecified: false } },
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: "babel-loader",
              options: {
                presets: [["@babel/preset-env", { targets: { chrome: "100" } }], ["@babel/preset-react", { runtime: "automatic" }]],
                plugins: [["istanbul", { include: ["src/**"], exclude: ["src/main.jsx"] }]]
              }
            }
          },
          { test: /\.css$/, use: "null-loader" }
        ]
      }
    },
    client: {
      jasmine: { random: false, timeoutInterval: 10000 },
      clearContext: false
    },
    reporters: ["spec", "kjhtml", "coverage"],
    specReporter: { suppressSkipped: true, showSpecTiming: true },
    coverageReporter: {
      dir: path.join(__dirname, "coverage"),
      reporters: [
        { type: "html", subdir: "html" },
        { type: "text-summary" },
        { type: "text", subdir: ".", file: "coverage.txt" },
        { type: "json-summary", subdir: ".", file: "coverage-summary.json" },
        { type: "lcovonly", subdir: ".", file: "lcov.info" }
      ],
      check: { global: { statements: 80, branches: 70, functions: 80, lines: 80 } }
    },
    browsers: ["ChromeHeadlessCI"],
    customLaunchers: {
      ChromeHeadlessCI: { base: "ChromeHeadless", flags: ["--no-sandbox", "--disable-gpu"] }
    },
    singleRun: false,
    restartOnFileChange: true
  });
};
