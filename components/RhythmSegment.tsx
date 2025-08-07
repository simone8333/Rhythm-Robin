
import React, { useRef } from 'react';
import type { PlacedRhythmItem } from '../types';
import { useRhythmDrag } from '../hooks/useRhythmDrag';
import { ChevronRightIcon } from './icons';

interface RhythmSegmentProps {
  item: PlacedRhythmItem;
  onRemove: (index: number) => void;
  gridColStart: number;
  gridColEnd: number;
  isContinuation: boolean;
  continues: boolean;
}

const RhythmSegment: React.FC<RhythmSegmentProps> = ({ item, onRemove, gridColStart, gridColEnd, isContinuation, continues }) => {
  const { isDragging, drag } = useRhythmDrag(item);

  const ref = useRef<HTMLDivElement>(null);
  drag(ref);

  const style = {
    gridColumn: `${gridColStart} / ${gridColEnd}`,
    zIndex: 10,
  };

  const continuationClasses = `
    ${isContinuation ? 'rounded-l-none' : 'rounded-l-lg'}
    ${continues ? 'rounded-r-none' : 'rounded-r-lg'}
  `;

  return (
    <div
      ref={ref}
      style={style}
      onClick={() => onRemove(item.timelineIndex)}
      className={`absolute inset-0 m-px flex items-center justify-center bg-gradient-to-r from-blue-500 to-sky-400 text-white border border-blue-600/50 shadow-lg cursor-pointer transition-opacity hover:opacity-80 active:cursor-grabbing ${continuationClasses} ${isDragging ? 'opacity-30' : 'opacity-100'}`}
      aria-label={`${item.name} at beat ${item.timelineIndex + 1}`}
    >
      <div className="w-16 h-12 p-1 flex items-center justify-center">
        {!isContinuation && item.symbol}
      </div>
      
       {continues && (
        <div className="absolute -right-[10px] top-1/2 -translate-y-1/2 bg-sky-400 p-1 rounded-full shadow-lg border-2 border-white/50 z-20">
            <ChevronRightIcon className="w-4 h-4 text-white" />
        </div>
      )}

       {isContinuation && (
        <div className="absolute -left-[10px] top-1/2 -translate-y-1/2 bg-blue-500 p-1 rounded-full shadow-lg border-2 border-white/50 z-20">
            <ChevronRightIcon className="w-4 h-4 text-white" />
        </div>
      )}
    </div>
  );
};

export default RhythmSegment;
