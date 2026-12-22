// Keeps the app small. Expo Router lists a few optional libraries (animations, gestures, SF/Material
// symbols) for features this app does not use: drawer, JS stack, native tabs. They come in through
// react-native-drawer-layout. Resolving them to empty modules keeps them, and the 1 MB Material
// Symbols font, out of the JS bundle. Their native code is excluded in package.json
// ("expo.autolinking.exclude"). If you ever use one of those router features, remove both.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const UNUSED = ['react-native-reanimated', 'react-native-worklets', 'react-native-gesture-handler', 'expo-symbols'];
const isUnused = (name) => UNUSED.some((pkg) => name === pkg || name.startsWith(pkg + '/'));

const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (isUnused(moduleName)) return { type: 'empty' };
  return (upstream ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
