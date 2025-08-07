
import React from 'react';

export const PlayIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5v14l11-7z" />
  </svg>
);

export const StopIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M6 6h12v12H6z" />
  </svg>
);

export const LoopIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M16.1 11.1c-1.8 0-3.3 1.2-3.8 2.8h-3.6c-0.5-1.6-2-2.8-3.8-2.8c-2.1 0-3.9 1.8-3.9 3.9c0 2.1 1.8 3.9 3.9 3.9c1.8 0 3.3-1.2 3.8-2.8h3.6c0.5 1.6 2 2.8 3.8 2.8c2.1 0 3.9-1.8 3.9-3.9C20 12.8 18.2 11.1 16.1 11.1z" transform="scale(1.1) translate(-1, -2)" />
    </svg>
);


export const TrashIcon = ({ className = 'w-6 h-6' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);

export const ClearIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M16,5H19V8H16V5M16,9H19V12H16V9M16,13H19V16H16V13M8,5H11V8H8V5M8,9H11V12H8V9M8,13H11V16H8V13M4,5H7V8H4V5M4,9H7V12H4V9M4,13H7V16H4V13M4,18H19V21H4V18Z" />
    </svg>
);

export const SnareIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="8"/>
        <path d="m6 18 12-12"/>
        <path d="m18 18-12-12"/>
    </svg>
);

export const PianoIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 4h14v10H5z" />
        <path d="M7.5 4v6h-1V4zm3 0v6h-1V4zm3 0v6h-1V4zm3 0v6h-1V4zm3 0v6h-1V4z" fill="white" />
        <path d="M5 14h14v2H5z" />
    </svg>
);

export const ChevronLeftIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);

export const ChevronRightIcon = ({ className = 'w-5 h-5' }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
    </svg>
);

export const MetronomeIcon = ({ className = 'w-6 h-6' }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 22l9-18 9 18H3z" />
        <path d="M12 4v18" />
        <path d="M8 12h8" />
    </svg>
);
