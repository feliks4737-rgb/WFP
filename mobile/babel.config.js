module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
    [
      'module-resolver',
      {
        alias: {
          '@components': './src/components',
          '@screens': './src/screens',
          '@redux': './src/redux',
          '@api': './src/api',
          '@utils': './src/utils',
          '@types': './src/types',
          '@constants': './src/constants',
        },
      },
    ],
  ],
};
