/**
 * Optional native speech module. Present only when the app bundles
 * `@react-native-voice/voice`. Absent on web — keep typecheck green.
 */
declare module "@react-native-voice/voice" {
  type SpeechEvent = { value?: string[] };
  type SpeechErrorEvent = {
    error?: { message?: string; code?: string };
  };

  type VoiceModule = {
    start: (locale: string) => Promise<void>;
    stop: () => Promise<void>;
    cancel: () => Promise<void>;
    destroy: () => Promise<void>;
    removeAllListeners: () => void;
    isAvailable: () => Promise<number | boolean>;
    onSpeechPartialResults?: (e: SpeechEvent) => void;
    onSpeechResults?: (e: SpeechEvent) => void;
    onSpeechError?: (e: SpeechErrorEvent) => void;
    onSpeechEnd?: () => void;
  };

  const Voice: VoiceModule;
  export default Voice;
}
