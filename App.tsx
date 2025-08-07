
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { RHYTHM_PATTERNS } from './constants';
import RhythmCard from './components/RhythmCard';
import TimelineSlot from './components/TimelineSlot';
import TrashCan from './components/TrashCan';
import RhythmSegment from './components/RhythmSegment';
import { useAudioEngine } from './hooks/useAudioEngine';
import { useUiSound, initUiSounds } from './hooks/useUiSound';
import { PlayIcon, StopIcon, LoopIcon, ClearIcon, SnareIcon, PianoIcon, ChevronLeftIcon, ChevronRightIcon, MetronomeIcon } from './components/icons';
import type { RhythmItemDef, Instrument } from './types';

const App: React.FC = () => {
  const [timeSignature, setTimeSignature] = useState<3 | 4>(4);
  const [measures, setMeasures] = useState<1 | 2 | 3 | 4>(1);
  const [instrument, setInstrument] = useState<Instrument>('snare');
  const totalBeats = timeSignature * measures;
  
  const [timeline, setTimeline] = useState<(RhythmItemDef | null)[]>(Array(totalBeats).fill(null));
  const [bpm, setBpm] = useState<number>(100);
  const [isLooping, setIsLooping] = useState(false);
  const [isMetronomeOn, setIsMetronomeOn] = useState(true);
  
  const audioInitialized = useRef(false);
  const appContainerRef = useRef<HTMLDivElement>(null);

  const { play, stop, isPlaying, activeBeat, countdown } = useAudioEngine(timeline, bpm, isLooping, totalBeats, timeSignature, instrument, isMetronomeOn);
  const { playErrorSound } = useUiSound();

  const stableStop = useCallback(stop, [stop]);

  // Effect to initialize all audio contexts on the first user interaction.
  useEffect(() => {
    const initAudio = () => {
      if (!audioInitialized.current) {
        initUiSounds();
        audioInitialized.current = true;
      }
    };

    const container = appContainerRef.current;
    container?.addEventListener('click', initAudio, { once: true });
    container?.addEventListener('touchstart', initAudio, { once: true });

    return () => {
      container?.removeEventListener('click', initAudio);
      container?.removeEventListener('touchstart', initAudio);
    };
  }, []);

  useEffect(() => {
    stableStop();
    const newTotalBeats = timeSignature * measures;
    setTimeline(prevTimeline => {
        const currentTotalBeats = prevTimeline.length;
        if (newTotalBeats === currentTotalBeats) return prevTimeline;
        
        if (newTotalBeats > currentTotalBeats) {
            return [...prevTimeline, ...Array(newTotalBeats - currentTotalBeats).fill(null)];
        } else {
            const slicedTimeline = prevTimeline.slice(0, newTotalBeats);
            return slicedTimeline.map((item, i) => {
                 if (item && i + item.durationInBeats > newTotalBeats) {
                    return null;
                 }
                 return item;
            });
        }
    });
  }, [timeSignature, measures, stableStop]);
  
  const handleRemove = useCallback((indexToRemove: number) => {
     setTimeline(prevTimeline => {
        const newTimeline = [...prevTimeline];
        const itemToRemove = newTimeline[indexToRemove];
        if (itemToRemove) {
          newTimeline[indexToRemove] = null;
        }
        return newTimeline;
    });
  }, []);

  const isBeatOccupied = useCallback((beatIndex: number, currentTimeline: (RhythmItemDef | null)[], itemBeingDragged: RhythmItemDef | null = null): boolean => {
    for (let i = 0; i < currentTimeline.length; i++) {
        const item = currentTimeline[i];
        if (item && (!itemBeingDragged || item.timelineIndex !== itemBeingDragged.timelineIndex)) {
            if (beatIndex >= i && beatIndex < i + item.durationInBeats) {
                return true;
            }
        }
    }
    return false;
  }, []);

  const handleDrop = useCallback((dropIndex: number, droppedItem: RhythmItemDef) => {
    setTimeline(prevTimeline => {
      const newTimeline = [...prevTimeline];
      
      if (typeof droppedItem.timelineIndex === 'number') {
        newTimeline[droppedItem.timelineIndex] = null;
      }
      
      newTimeline[dropIndex] = { ...droppedItem, timelineIndex: dropIndex };
      return newTimeline;
    });
  }, []);
  
  const handleClickToAdd = useCallback((itemToAdd: RhythmItemDef) => {
    if (isPlaying) return;
    
    setTimeline(prevTimeline => {
        for (let i = 0; i <= prevTimeline.length - itemToAdd.durationInBeats; i++) {
            let spaceIsFree = true;
            for (let k = 0; k < itemToAdd.durationInBeats; k++) {
                if (isBeatOccupied(i + k, prevTimeline)) {
                    spaceIsFree = false;
                    i = i + k;
                    break;
                }
            }
            
            if (spaceIsFree) {
                const newTimeline = [...prevTimeline];
                newTimeline[i] = { ...itemToAdd, timelineIndex: i };
                return newTimeline;
            }
        }
        
        playErrorSound();
        return prevTimeline;
    });
  }, [isPlaying, isBeatOccupied, playErrorSound]);


  const handleClear = () => {
    if (isPlaying) return;
    setTimeline(Array(totalBeats).fill(null));
  };

  const canDropItem = useCallback((dropIndex: number, droppedItem: RhythmItemDef): boolean => {
    if (dropIndex + droppedItem.durationInBeats > totalBeats) {
        return false;
    }
    for (let i = 0; i < droppedItem.durationInBeats; i++) {
        if (isBeatOccupied(dropIndex + i, timeline, droppedItem)) {
            return false;
        }
    }
    return true;
  }, [totalBeats, timeline, isBeatOccupied]);
  
  const baseButtonClass = "px-4 py-2 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed disabled:shadow-md";

  return (
    <DndProvider backend={HTML5Backend}>
      <div ref={appContainerRef} className="min-h-screen flex flex-col items-center p-4 sm:p-6">
        <div className="w-full max-w-6xl mx-auto">
          <header className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 tracking-tight">Rhythm Composer</h1>
            <p className="text-slate-500 mt-2 text-lg">Drag and drop rhythm cards onto the timeline to compose your beat.</p>
          </header>

          <main className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <aside className="lg:col-span-1 bg-white p-4 rounded-xl shadow-lg lg:sticky lg:top-6 self-start">
              <h2 className="text-xl font-semibold mb-4 text-center border-b border-slate-200 pb-3 tracking-wide">RHYTHM CARDS</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-4 justify-items-center">
                {RHYTHM_PATTERNS.map((item) => (
                  <RhythmCard key={item.id} item={item} onClick={handleClickToAdd} />
                ))}
              </div>
               <TrashCan onRemove={handleRemove} />
            </aside>

            <div className="lg:col-span-3">
              <div className="bg-white p-4 sm:p-6 rounded-xl shadow-lg">
                <div className="relative">
                    {countdown !== null && (
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-30 rounded-xl">
                        <span className="text-8xl font-bold text-blue-500 animate-pulse">{countdown}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
                        <div className="flex flex-col items-start gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-500 w-20">Time:</span>
                                {[4, 3].map(sig => (
                                    <button
                                        key={sig}
                                        onClick={() => setTimeSignature(sig as 3 | 4)}
                                        disabled={isPlaying}
                                        className={`${baseButtonClass} w-20 ${timeSignature === sig ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'}`}
                                    >
                                        {sig}/4
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-500 w-20">Measures:</span>
                                <div className="flex items-center bg-slate-100 rounded-lg">
                                    <button
                                        onClick={() => setMeasures(prev => Math.max(1, prev - 1) as 1 | 2 | 3 | 4)}
                                        disabled={isPlaying || measures === 1}
                                        className="px-2 py-2 text-slate-500 hover:text-purple-600 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors rounded-l-lg"
                                        aria-label="Decrease measures"
                                    >
                                        <ChevronLeftIcon className="w-5 h-5" />
                                    </button>
                                    <span className="font-mono text-purple-700 w-24 text-center text-sm font-bold select-none border-x border-slate-200 py-2">
                                        {measures} Bar{measures > 1 ? 's' : ''}
                                    </span>
                                    <button
                                        onClick={() => setMeasures(prev => Math.min(4, prev + 1) as 1 | 2 | 3 | 4)}
                                        disabled={isPlaying || measures === 4}
                                        className="px-2 py-2 text-slate-500 hover:text-purple-600 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors rounded-r-lg"
                                        aria-label="Increase measures"
                                    >
                                        <ChevronRightIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                             <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-500 w-20">Instrument:</span>
                                <button onClick={() => setInstrument('snare')} disabled={isPlaying} className={`${baseButtonClass} w-24 capitalize ${instrument === 'snare' ? 'bg-teal-600 text-white' : 'bg-teal-100 text-teal-700 hover:bg-teal-200'}`}>
                                    <SnareIcon /> Snare
                                </button>
                                <button onClick={() => setInstrument('piano')} disabled={isPlaying} className={`${baseButtonClass} w-24 capitalize ${instrument === 'piano' ? 'bg-teal-600 text-white' : 'bg-teal-100 text-teal-700 hover:bg-teal-200'}`}>
                                    <PianoIcon /> Piano
                                </button>
                            </div>
                        </div>

                      <div className="flex items-center flex-wrap gap-2 sm:gap-4">
                        <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-lg">
                           <MetronomeIcon className="w-6 h-6 text-slate-500"/>
                           <input
                            type="range"
                            min="40"
                            max="200"
                            value={bpm}
                            onChange={(e) => setBpm(Number(e.target.value))}
                            disabled={isPlaying}
                            className="w-24 sm:w-32 cursor-pointer accent-blue-500"
                          />
                          <span className="font-mono bg-white text-slate-700 px-2 py-1 rounded-md w-16 text-center text-sm font-bold">{bpm} <span className="text-xs font-normal">BPM</span></span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-center sm:justify-end gap-3 mb-6">
                        <button
                          onClick={() => setIsMetronomeOn(!isMetronomeOn)}
                          className={`${baseButtonClass} ${
                          isMetronomeOn
                              ? 'bg-purple-500 text-white hover:bg-purple-600'
                              : 'bg-purple-100 text-purple-800 hover:bg-purple-200'
                          }`}
                          aria-label="Toggle Metronome"
                        >
                          <MetronomeIcon className="w-5 h-5"/>
                          <span>Metronome</span>
                        </button>
                        <button
                          onClick={() => setIsLooping(!isLooping)}
                          className={`${baseButtonClass} ${
                          isLooping
                              ? 'bg-sky-500 text-white hover:bg-sky-600'
                              : 'bg-sky-100 text-sky-800 hover:bg-sky-200'
                          }`}
                          aria-label="Toggle Loop"
                      >
                         <LoopIcon />
                         <span>Loop</span>
                      </button>
                       <button
                          onClick={handleClear}
                          disabled={isPlaying}
                          className={`${baseButtonClass} bg-blue-500 hover:bg-blue-600 text-white`}
                        >
                          <ClearIcon className="w-4 h-4" />
                          <span>Reset</span>
                        </button>
                        <button
                          onClick={isPlaying ? stop : play}
                          className={`${baseButtonClass} min-w-[100px] text-white ${
                            isPlaying
                              ? 'bg-red-500 hover:bg-red-600'
                              : 'bg-green-500 hover:bg-green-600'
                          }`}
                        >
                          {isPlaying ? <StopIcon /> : <PlayIcon />}
                          <span>{isPlaying ? 'Stop' : 'Play'}</span>
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                  {Array.from({ length: measures }).map((_, measureIndex) => (
                      <div
                          key={measureIndex}
                          className="relative grid gap-4"
                          style={{ gridTemplateColumns: `repeat(${timeSignature}, minmax(0, 1fr))` }}
                      >
                          {/* Render placeholder slots first as drop targets */}
                          {Array.from({ length: timeSignature }).map((_, beatInMeasureIndex) => {
                              const timelineIndex = measureIndex * timeSignature + beatInMeasureIndex;
                              return (
                                  <TimelineSlot
                                      key={timelineIndex}
                                      index={timelineIndex}
                                      onDrop={handleDrop}
                                      isActive={activeBeat === timelineIndex}
                                      canDropItem={canDropItem}
                                      isOccupied={isBeatOccupied(timelineIndex, timeline)}
                                  />
                              );
                          })}

                          {/* Render the visual rhythm segments on top of the grid */}
                          {timeline.map((item, itemStartIndex) => {
                              if (!item) return null;

                              const itemStartMeasure = Math.floor(itemStartIndex / timeSignature);
                              const itemEndMeasure = Math.floor((itemStartIndex + item.durationInBeats - 1) / timeSignature);

                              if (measureIndex < itemStartMeasure || measureIndex > itemEndMeasure) {
                                  return null;
                              }

                              const gridColStart = itemStartMeasure === measureIndex ? (itemStartIndex % timeSignature) + 1 : 1;
                              const gridColEnd = itemEndMeasure === measureIndex ? ((itemStartIndex + item.durationInBeats - 1) % timeSignature) + 2 : timeSignature + 2;

                              return (
                                  <RhythmSegment
                                      key={itemStartIndex}
                                      item={{...item, timelineIndex: itemStartIndex}}
                                      onRemove={handleRemove}
                                      gridColStart={gridColStart}
                                      gridColEnd={gridColEnd}
                                      isContinuation={itemStartMeasure < measureIndex}
                                      continues={itemEndMeasure > measureIndex}
                                  />
                              );
                          })}
                      </div>
                  ))}
                </div>

              </div>
            </div>
          </main>
        </div>
      </div>
    </DndProvider>
  );
};

export default App;
