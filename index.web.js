/**
 * Web entry point — React Native Web
 */
import { AppRegistry } from 'react-native';
import App from './App';

AppRegistry.registerComponent('MusicApp', () => App);
AppRegistry.runApplication('MusicApp', {
  initialProps: {},
  rootTag: document.getElementById('app-root'),
});
