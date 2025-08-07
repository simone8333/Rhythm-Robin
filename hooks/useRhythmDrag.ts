
import { useDrag } from 'react-dnd';
import { ItemTypes } from '../types';
import type { RhythmItemDef } from '../types';
import { useUiSound } from './useUiSound';

/**
 * A custom hook to handle the drag logic for rhythm items.
 * It encapsulates react-dnd's useDrag hook and adds auditory feedback for invalid drop attempts.
 * @param item The rhythm item definition.
 * @returns An object with `isDragging` state and the `drag` ref to be attached to the component.
 */
export const useRhythmDrag = (item: RhythmItemDef) => {
    const { playErrorSound } = useUiSound();

    const [{ isDragging }, drag] = useDrag(() => ({
        type: ItemTypes.RHYTHM_CARD,
        item: item,
        collect: (monitor) => ({
            isDragging: !!monitor.isDragging(),
        }),
        end: (draggedItem, monitor) => {
            // monitor.didDrop() returns false if the item was not dropped on a valid target.
            // This is our chance to provide feedback to the user.
            if (!monitor.didDrop()) {
                playErrorSound();
            }
        },
    }), [item, playErrorSound]);

    return { isDragging, drag };
};
