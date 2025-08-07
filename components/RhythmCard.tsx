
import React, { useRef } from 'react';
import type { RhythmItemDef } from '../types';
import { useRhythmDrag } from '../hooks/useRhythmDrag';

interface RhythmCardProps {
  item: RhythmItemDef;
  onClick: (item: RhythmItemDef) => void;
}

const RhythmCard: React.FC<RhythmCardProps> = ({ item, onClick }) => {
  const { isDragging, drag } = useRhythmDrag(item);

  const ref = useRef<HTMLDivElement>(null);
  drag(ref);

  const handleClick = (e: React.MouseEvent) => {
    // Prevent click from firing during a drag operation
    if (isDragging) {
      e.preventDefault();
      return;
    }
    onClick(item);
  };

  return (
    <div
      ref={ref}
      onClick={handleClick}
      className={`w-24 h-20 bg-gradient-to-r from-blue-500 to-sky-400 text-white rounded-lg shadow-md flex flex-col items-center justify-center p-2 cursor-grab transition-all duration-200 transform hover:-translate-y-0.5 hover:shadow-lg active:shadow-inner active:scale-95 ${isDragging ? 'opacity-40 scale-95' : 'opacity-100'}`}
      style={{ touchAction: 'none' }}
    >
      <div className="flex-grow w-full flex items-center justify-center">
        {item.symbol}
      </div>
    </div>
  );
};

export default RhythmCard;
