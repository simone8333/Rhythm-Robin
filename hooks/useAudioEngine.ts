
import { useState, useRef, useEffect, useCallback } from 'react';
import type { RhythmItemDef, RhythmNote, Instrument } from '../types';

const lookahead = 25.0; // How frequently to call scheduling function (in milliseconds)
const scheduleAheadTime = 0.1; // How far ahead to schedule audio (in seconds)


export const useAudioEngine = (
  timeline: (RhythmItemDef | null)[],
  bpm: number,
  isLooping: boolean,
  totalBeats: number,
  timeSignature: 3 | 4,
  instrument: Instrument,
  isMetronomeOn: boolean,
) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const schedulerTimerRef = useRef<number | null>(null);
  const stopTimeoutRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef(0.0);
  const currentBeatRef = useRef(0);

  const metronomeSoundBufferRef = useRef<AudioBuffer | null>(null);
  const snareSoundBufferRef = useRef<AudioBuffer | null>(null);
  
  const countdownBeats = timeSignature;

  const createClick = useCallback(async (context: AudioContext) => {
    // A clean, classic "beep" sound, less harsh.
    const duration = 0.1;
    const buffer = context.createBuffer(1, context.sampleRate * duration, context.sampleRate);
    const data = buffer.getChannelData(0);
    
    // A4 pitch for a clear, standard metronome sound.
    const freq = 440.0; 

    for (let i = 0; i < data.length; i++) {
        const time = i / context.sampleRate;
        // Fast exponential decay for a clean 'beep' without a long tail or harshness.
        const envelope = Math.exp(-time * 50.0); 
        data[i] = Math.sin(2 * Math.PI * freq * time) * envelope;
    }
    return buffer;
  }, []);

  const createSnare = useCallback(async (context: AudioContext) => {
    const bufferSize = context.sampleRate * 0.2;
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);
    const noise = Array.from({ length: bufferSize }, () => Math.random() * 2 - 1);
    const body = Array.from({ length: bufferSize }, (_, i) => Math.sin(i / bufferSize * Math.PI * 180));
    for (let i = 0; i < bufferSize; i++) {
        const env = Math.exp(-i / (context.sampleRate * 0.05));
        data[i] = (noise[i] * 0.8 + body[i] * 0.2) * env;
    }
    return buffer;
  }, []);
  
  const stop = useCallback(() => {
    setIsPlaying(false);
    if (schedulerTimerRef.current) {
      clearTimeout(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
    if (stopTimeoutRef.current) {
      clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
    setActiveBeat(null);
    setCountdown(null);
  }, []);

  useEffect(() => {
    const initAudio = async () => {
      // Create a single, persistent AudioContext.
      if (!audioContextRef.current) {
          const context = new (window.AudioContext || (window as any).webkitAudioContext)();
          audioContextRef.current = context;
          metronomeSoundBufferRef.current = await createClick(context);
          snareSoundBufferRef.current = await createSnare(context);
      }
    };
    initAudio();
    
    // Cleanup function when the component unmounts
    return () => {
        stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  const scheduleSound = (buffer: AudioBuffer | null, time: number) => {
    if (!audioContextRef.current || !buffer) return;
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.start(time);
  };

  const schedulePianoNote = (startTime: number, durationSeconds: number) => {
    const context = audioContextRef.current;
    if (!context) return;

    // --- Master Gain and ADSR Envelope ---
    const masterGain = context.createGain();
    masterGain.connect(context.destination);
    
    // ADSR values for a cleaner, non-distorted piano
    const attackTime = 0.01;
    const decayTime = 0.3;
    const sustainLevel = 0.4;
    const releaseTime = 0.5;
    const noteEndTime = startTime + durationSeconds;
    const finalStopTime = noteEndTime + releaseTime;

    // Reduce overall gain to prevent clipping/distortion
    const peakGain = 0.5;

    masterGain.gain.setValueAtTime(0, startTime);
    masterGain.gain.linearRampToValueAtTime(peakGain, startTime + attackTime);
    masterGain.gain.setTargetAtTime(peakGain * sustainLevel, startTime + attackTime, decayTime);
    masterGain.gain.setValueAtTime(peakGain * sustainLevel, noteEndTime);
    masterGain.gain.linearRampToValueAtTime(0, finalStopTime);

    // --- Simplified, cleaner tonal part to prevent distortion ---
    const fundamental = 329.63; // E4 (pitch raised by 2 tones as previously requested)
    
    // Simple, clean harmonics without detuning to avoid dissonance.
    const harmonics = [
        { type: 'sine', freqMul: 1, gain: 1.0 },     // Fundamental
        { type: 'triangle', freqMul: 2, gain: 0.25 },  // Octave harmonic (triangle is softer)
        { type: 'sine', freqMul: 3, gain: 0.1 },      // Fifth above octave
    ];

    harmonics.forEach(h => {
        const osc = context.createOscillator();
        const gainNode = context.createGain();
        
        osc.type = h.type as OscillatorType;
        osc.frequency.setValueAtTime(fundamental * h.freqMul, startTime);
        
        // Individual gain for this harmonic
        gainNode.gain.value = h.gain;

        osc.connect(gainNode).connect(masterGain);
        osc.start(startTime);
        osc.stop(finalStopTime + 0.01); 
    });
  };

  const schedule = useCallback(() => {
    const context = audioContextRef.current;
    if (!context) return;

    const beatDuration = 60.0 / bpm;

    while (nextNoteTimeRef.current < context.currentTime + scheduleAheadTime) {
      const beat = currentBeatRef.current;
      
      if (!isLooping && beat >= totalBeats + countdownBeats) {
          // --- Natural end of playback ---
          if (schedulerTimerRef.current) {
              clearTimeout(schedulerTimerRef.current);
              schedulerTimerRef.current = null;
          }
          // Delay the final stop() call to allow release tails to fade out.
          const pianoReleaseTime = 0.5; // MUST match the synth's releaseTime
          const stopDelay = instrument === 'piano' ? pianoReleaseTime * 1000 : 50;
          
          stopTimeoutRef.current = window.setTimeout(stop, stopDelay);
          return; // End the scheduler loop
      }

      const scheduledTime = nextNoteTimeRef.current;
      const isCountdownPhase = beat < countdownBeats;

      if (isCountdownPhase) {
        scheduleSound(metronomeSoundBufferRef.current, scheduledTime);
        const countdownVal = countdownBeats - beat;
        setTimeout(() => setCountdown(countdownVal), (scheduledTime - context.currentTime) * 1000);
      } else {
        const timelineBeat = (beat - countdownBeats) % totalBeats;
        
        setTimeout(() => {
            setCountdown(null);
            setActiveBeat(timelineBeat);
        }, (scheduledTime - context.currentTime) * 1000);

        if (isMetronomeOn) {
            scheduleSound(metronomeSoundBufferRef.current, scheduledTime);
        }
        
        const item = timeline[timelineBeat];
        if (item) {
          item.notes.forEach((note: RhythmNote) => {
            const noteAbsoluteTime = scheduledTime + (note.time * beatDuration);
            const noteDurationSeconds = note.duration * beatDuration;
            if (instrument === 'piano') {
              schedulePianoNote(noteAbsoluteTime, noteDurationSeconds);
            } else {
              scheduleSound(snareSoundBufferRef.current, noteAbsoluteTime);
            }
          });
        }
      }

      nextNoteTimeRef.current += beatDuration;
      currentBeatRef.current++;
    }
    schedulerTimerRef.current = window.setTimeout(schedule, lookahead);
  }, [bpm, timeline, stop, isLooping, totalBeats, countdownBeats, instrument, isMetronomeOn, createClick, schedulePianoNote, createSnare]);


  const play = () => {
    if (isPlaying) return;
    const context = audioContextRef.current;
    if (!context) return;
    if (context.state === 'suspended') {
        context.resume();
    }
    
    // Clear any pending stop from a previous natural end
    if (stopTimeoutRef.current) {
        clearTimeout(stopTimeoutRef.current);
    }

    setIsPlaying(true);
    currentBeatRef.current = 0;
    nextNoteTimeRef.current = context.currentTime + 0.1;
    schedule();
  };

   useEffect(() => {
    const reInitSounds = async () => {
        if (audioContextRef.current) {
            metronomeSoundBufferRef.current = await createClick(audioContextRef.current);
            snareSoundBufferRef.current = await createSnare(audioContextRef.current);
        }
    };
    reInitSounds();
   }, [createClick, createSnare]);


  return { play, stop, isPlaying, activeBeat, countdown };
};
