
import React, { useRef } from 'react';
import { useDrop } from 'react-dnd';
import { TrashIcon } from './icons';
import type { PlacedRhythmItem } from '../types';
import { ItemTypes } from '../types';

interface TrashCanProps {
    onRemove: (index: number) => void;
}

const TrashCan: React.FC<TrashCanProps> = ({ onRemove }) => {
    const [{ isOver, canDrop }, drop] = useDrop(() => ({
        accept: ItemTypes.RHYTHM_CARD,
        drop: (item: PlacedRhythmItem) => {
            if (typeof item.timelineIndex === 'number') {
                onRemove(item.timelineIndex);
            }
        },
        canDrop: (item: PlacedRhythmItem) => typeof item.timelineIndex === 'number',
        collect: (monitor) => ({
            isOver: !!monitor.isOver(),
            canDrop: !!monitor.canDrop(),
        }),
    }));

    const ref = useRef<HTMLDivElement>(null);
    drop(ref);
    
    const baseClasses = 'relative flex flex-col items-center justify-center w-full h-24 rounded-xl transition-all duration-200';
    const stateClasses = isOver && canDrop 
        ? 'bg-red-500 text-white scale-105' 
        : 'bg-red-100/60 text-red-400 hover:bg-red-100/80 hover:text-red-500';

    return (
        <div className="mt-6 pt-6 border-t border-slate-200">
            <div ref={ref} className={`${baseClasses} ${stateClasses}`}>
                <TrashIcon className="w-7 h-7" />
                <p className="text-sm mt-2 font-semibold">Remove</p>
            </div>
        </div>
    );
};

export default TrashCan;