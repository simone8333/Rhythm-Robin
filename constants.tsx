
import React from 'react';
import type { RhythmItemDef } from './types';

// Lightweight, performant SVG components for musical notation.

const WholeNoteSymbol = () => (
    <svg viewBox="0 0 32 32" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="16" cy="20" rx="8" ry="5"/>
    </svg>
);

const HalfNoteSymbol = () => (
    <svg viewBox="0 0 32 32" className="w-10 h-10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="11" cy="25" rx="6" ry="4"/>
        <line x1="17" y1="25" x2="17" y2="5" />
    </svg>
);

const QuarterNoteSymbol = () => (
    <svg viewBox="0 0 32 32" className="w-10 h-10" fill="currentColor">
        <ellipse cx="11" cy="25" rx="6" ry="4"/>
        <path d="M17 25 L 17 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const QuarterRestSymbol = () => (
    <svg viewBox="0 0 32 32" className="w-10 h-10" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13,8 C17,9 14,15 15,17 C16,19 17,20 14,22 C11,24 12,26 16,25" />
    </svg>
);

const EighthRestSymbol = ({ className = 'w-8 h-8' }: { className?: string }) => (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor">
        {/* Definitive, musically-accurate eighth rest symbol */}
        <circle cx="14" cy="11" r="3.5" />
        <path d="M12,12 C12,12 8,16 12,23 L15,23 C11,16 14,13 14,12 Z" />
    </svg>
);

const TwoEighthNotesSymbol = () => (
    <svg viewBox="0 0 32 32" className="w-12 h-12" fill="currentColor">
        <ellipse cx="8" cy="25" rx="5" ry="3.5"/>
        <path d="M13 25 L 13 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="20" cy="25" rx="5" ry="3.5"/>
        <path d="M25 25 L 25 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="13" y="5" width="12" height="2.5" />
    </svg>
);

const EighthNoteAndRestSymbol = () => (
    <svg viewBox="0 0 40 32" className="w-12 h-12" stroke="currentColor">
      {/* Eighth Note */}
      <g fill="currentColor">
        <ellipse cx="8" cy="25" rx="5" ry="3.5" />
        <path d="M13 25 L 13 5" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M13 5 C 18 8, 18 12, 13 12" strokeWidth="1.5" />
      </g>
      {/* Correct Eighth Rest Symbol */}
      <g transform="translate(10, -2)">
        <EighthRestSymbol className="w-10 h-10" />
      </g>
    </svg>
);

const EighthRestAndNoteSymbol = () => (
    <svg viewBox="0 0 40 32" className="w-12 h-12" stroke="currentColor">
      {/* Correct Eighth Rest Symbol */}
      <g transform="translate(-4, -2)">
        <EighthRestSymbol className="w-10 h-10" />
      </g>
      {/* Eighth Note */}
      <g transform="translate(10, 0)" fill="currentColor">
        <ellipse cx="20" cy="25" rx="5" ry="3.5" />
        <path d="M25 25 L 25 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M25 5 C 30 8, 30 12, 25 12" stroke="currentColor" strokeWidth="1.5" />
      </g>
    </svg>
);

const FourSixteenthNotesSymbol = () => (
    <svg viewBox="0 0 48 32" className="w-16 h-12" fill="currentColor">
        <path d="M11 25 L 11 5 M23 25 L 23 5 M35 25 L 35 5 M47 25 L 47 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="6" cy="25" rx="5" ry="3.5"/>
        <ellipse cx="18" cy="25" rx="5" ry="3.5"/>
        <ellipse cx="30" cy="25" rx="5" ry="3.5"/>
        <ellipse cx="42" cy="25" rx="5" ry="3.5"/>
        <rect x="11" y="5" width="36" height="2" />
        <rect x="11" y="9" width="36" height="2" />
    </svg>
);

const EighthNoteTripletSymbol = () => (
    <svg viewBox="0 0 40 32" className="w-14 h-12" fill="currentColor">
        <path d="M11 25 L 11 5 M23 25 L 23 5 M35 25 L 35 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <ellipse cx="6" cy="25" rx="5" ry="3.5"/>
        <ellipse cx="18" cy="25" rx="5" ry="3.5"/>
        <ellipse cx="30" cy="25" rx="5" ry="3.5"/>
        <rect x="11" y="5" width="24" height="2.5" />
        <text x="23" y="4" fontSize="8" textAnchor="middle" stroke="none" fill="currentColor" fontFamily="sans-serif" fontWeight="bold">3</text>
    </svg>
);


export const RHYTHM_PATTERNS: RhythmItemDef[] = [
  {
    id: 'whole_note',
    name: 'Whole Note',
    durationInBeats: 4,
    symbol: <WholeNoteSymbol />,
    notes: [{ time: 0, duration: 4 }],
  },
  {
    id: 'half_note',
    name: 'Half Note',
    durationInBeats: 2,
    symbol: <HalfNoteSymbol />,
    notes: [{ time: 0, duration: 2 }],
  },
  {
    id: 'quarter_note',
    name: 'Quarter Note',
    durationInBeats: 1,
    symbol: <QuarterNoteSymbol />,
    notes: [{ time: 0, duration: 1 }],
  },
  {
    id: 'eighth_note',
    name: 'Two Eighths',
    durationInBeats: 1,
    symbol: <TwoEighthNotesSymbol />,
    notes: [
      { time: 0, duration: 0.5 },
      { time: 0.5, duration: 0.5 },
    ],
  },
  {
    id: 'sixteenth_note',
    name: 'Four Sixteenths',
    durationInBeats: 1,
    symbol: <FourSixteenthNotesSymbol />,
    notes: [
      { time: 0, duration: 0.25 },
      { time: 0.25, duration: 0.25 },
      { time: 0.5, duration: 0.25 },
      { time: 0.75, duration: 0.25 },
    ],
  },
  {
    id: 'eighth_triplet',
    name: 'Eighth Triplet',
    durationInBeats: 1,
    symbol: <EighthNoteTripletSymbol />,
    notes: [
      { time: 0, duration: 1 / 3 },
      { time: 1 / 3, duration: 1 / 3 },
      { time: 2 / 3, duration: 1 / 3 },
    ],
  },
  {
    id: 'quarter_rest',
    name: 'Quarter Rest',
    durationInBeats: 1,
    symbol: <QuarterRestSymbol />,
    notes: [],
  },
  {
    id: 'eighth_rest_note',
    name: 'Rest & Eighth',
    durationInBeats: 1,
    symbol: <EighthRestAndNoteSymbol />,
    notes: [{ time: 0.5, duration: 0.5 }],
  },
  {
    id: 'eighth_note_rest',
    name: 'Eighth & Rest',
    durationInBeats: 1,
    symbol: <EighthNoteAndRestSymbol />,
    notes: [{ time: 0, duration: 0.5 }],
  },
];
