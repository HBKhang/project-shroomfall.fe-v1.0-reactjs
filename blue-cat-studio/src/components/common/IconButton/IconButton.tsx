import React from 'react';

interface IconButtonProps {
    label: string; // read by screen readers and shown as the hover tooltip
    onClick: () => void;
    className?: string;
}

const baseClass = 'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer';

const Icon = ({ d }: { d: string }) => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
    </svg>
);

export const PlusIcon = () => <Icon d="M12 4v16m8-8H4" />;
export const XIcon = () => <Icon d="M6 18L18 6M6 6l12 12" />;

export const AddIconButton: React.FC<IconButtonProps> = ({ label, onClick, className = '' }) => (
    <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onClick}
        className={`${baseClass} border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 ${className}`}
    >
        <PlusIcon />
    </button>
);

export const RemoveIconButton: React.FC<IconButtonProps> = ({ label, onClick, className = '' }) => (
    <button
        type="button"
        aria-label={label}
        title={label}
        onClick={onClick}
        className={`${baseClass} border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 ${className}`}
    >
        <XIcon />
    </button>
);
