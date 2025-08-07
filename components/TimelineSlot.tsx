
import React, { useRef } from 'react';
import { useDrop } from 'react-dnd';
import type { RhythmItemDef } from '../types';
import { ItemTypes } from '../types';

interface TimelineSlotProps {
  index: number;
  onDrop: (index: number, item: RhythmItemDef) => void;
  isOccupied: boolean;
  isActive: boolean;
  canDropItem: (index: number, item: RhythmItemDef) => boolean;
}

const TimelineSlot: React.FC<TimelineSlotProps> = ({ index, onDrop, isOccupied, isActive, canDropItem }) => {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.RHYTHM_CARD,
    drop: (item: RhythmItemDef) => onDrop(index, item),
    canDrop: (item: RhythmItemDef) => canDropItem(index, item),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop(),
    }),
  }));

  const ref = useRef<HTMLDivElement>(null);
  drop(ref);

  const getBackgroundColor = () => {
    if (isActive) return 'bg-blue-500/30 ring-2 ring-blue-500';
    if (isOver && canDrop) return 'bg-green-500/40';
    if (isOver && !canDrop) return 'bg-red-500/40';
    if (isOccupied) return 'bg-slate-200/50';
    return 'bg-slate-200/80';
  };

  return (
    <div
      ref={ref}
      className={`relative rounded-lg transition-all duration-200 min-h-[80px] z-0 ${getBackgroundColor()}`}
      style={{ touchAction: 'none' }}
      aria-label={`Timeline beat ${index + 1}`}
    >
      {/* This component is now just a drop target. Content is rendered separately. */}
    </div>
  );
};

export default TimelineSlot;
