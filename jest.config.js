module.exports = {
  preset: '@react-native/jest-preset',
  // Redux Toolkit and its dep `immer` ship ESM that must be transpiled by babel-jest.
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?@react-native|react-native|@react-navigation|@reduxjs/toolkit|immer|redux-persist)',
  ],
};
