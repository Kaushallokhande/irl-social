// const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

// const config = {};

// module.exports = mergeConfig(getDefaultConfig(__dirname), config);





// const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config");

// module.exports = (async () => {
//   const defaultConfig = await getDefaultConfig(__dirname);
  
//   defaultConfig.resolver.extraNodeModules = {
//     crypto: require.resolve("react-native-crypto"),
//     stream: require.resolve("stream-browserify"),
//     events: require.resolve("events"),
//     buffer: require.resolve("buffer"),
//   };

//   return mergeConfig(defaultConfig, {});
// })();


const { getDefaultConfig } = require("@react-native/metro-config");

module.exports = (async () => {
    const config = await getDefaultConfig(__dirname);

    config.resolver.extraNodeModules = {
        stream: require.resolve("stream-browserify"),
        crypto: require.resolve("crypto-browserify"),
        buffer: require.resolve("buffer"),
    };

    return config;
})();
