const { withAppBuildGradle } = require("@expo/config-plugins");

/** Keep native object paths under Windows' 260-character limit. */
function withCmakeObjectPath(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.contents.includes("CMAKE_OBJECT_PATH_MAX")) return config;
    config.modResults.contents = config.modResults.contents.replace(
      'buildConfigField "String", "REACT_NATIVE_RELEASE_LEVEL"',
      `externalNativeBuild {\n            cmake {\n                arguments "-DCMAKE_OBJECT_PATH_MAX=240"\n            }\n        }\n        buildConfigField "String", "REACT_NATIVE_RELEASE_LEVEL"`,
    );
    return config;
  });
}

module.exports = withCmakeObjectPath;
