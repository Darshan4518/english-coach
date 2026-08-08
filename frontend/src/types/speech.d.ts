export {};

// The Web Speech API's SpeechRecognition constructor isn't in every
// TS lib.dom version yet, so it's typed loosely here rather than
// redeclaring the whole interface (which risks clashing with lib.dom
// on toolchains where it already exists).
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}
