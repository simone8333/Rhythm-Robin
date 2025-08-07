
import { useCallback } from 'react';

let audioContext: AudioContext | null = null;
let errorSoundBuffer: AudioBuffer | null = null;
let initPromise: Promise<void> | null = null;

const createErrorSound = async (context: AudioContext): Promise<AudioBuffer> => {
    const bufferSize = context.sampleRate * 0.15;
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);
    const frequency = 110;

    for (let i = 0; i < bufferSize; i++) {
        const time = i / context.sampleRate;
        const envelope = Math.exp(-time * 25);
        data[i] = Math.sin(2 * Math.PI * frequency * time) * envelope * 0.6;
    }
    return buffer;
};

/**
 * Initializes the UI sound system. Must be called from a user gesture.
 */
export const initUiSounds = (): Promise<void> => {
    if (!initPromise) {
        initPromise = (async () => {
            try {
                audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
                if (audioContext.state === 'suspended') {
                    await audioContext.resume();
                }
                errorSoundBuffer = await createErrorSound(audioContext);
            } catch (err) {
                console.error("Failed to initialize UI audio system:", err);
                // Reset promise so initialization can be re-attempted.
                initPromise = null;
            }
        })();
    }
    return initPromise;
};

/**
 * A hook that provides a function to play a UI sound for invalid actions.
 */
export const useUiSound = () => {
  const playErrorSound = useCallback(() => {
    if (!audioContext || !errorSoundBuffer) {
        console.warn("UI Audio not initialized. Sound was not played.");
        return;
    }

    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    const source = audioContext.createBufferSource();
    source.buffer = errorSoundBuffer;
    source.connect(audioContext.destination);
    source.start();
  }, []);

  return { playErrorSound };
};
