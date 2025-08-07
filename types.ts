import type { ReactNode } from 'react';

export interface RhythmNote {
  time: number; // 0 to 1, relative to the start of the beat
  duration: number; // in fractions of a beat
}

export interface RhythmItemDef {
  id: string;
  name: string;
  durationInBeats: number;
  symbol: ReactNode;
  notes: RhythmNote[];
  timelineIndex?: number; // Optional: To track original position when dragging
}

export interface PlacedRhythmItem extends RhythmItemDef {
  timelineIndex: number;
}

export enum ItemTypes {
  RHYTHM_CARD = 'rhythmCard',
}

export type Instrument = 'snare' | 'piano';