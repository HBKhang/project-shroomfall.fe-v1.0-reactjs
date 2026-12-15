import React, { useId, useState } from 'react';

interface FileImportModalProps {
    title: string;
    onClose: () => void;
    // Called with the chosen file; the page closes the modal on success
    onSubmit: (file: File) => void;
    isPending: boolean;
    isError?: boolean;
    accept?: string;
    hint?: string;
}

// Same look as the item/effect import modals
export const FileImportModal: React.FC<FileImportModalProps> = ({
    title,
    onClose,
    onSubmit,
    isPending,
    isError,
    accept,
    hint = 'Upload file containing blueprint data schemas',
}) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const inputId = useId();

    const close = () => {
        if (!isPending) onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (selectedFile) onSubmit(selectedFile);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/40 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-xl transition-all">
                <div className="flex items-center justify-between border-b border-sky-100 pb-3">
                    <h3 className="text-lg font-bold text-sky-950">{title}</h3>
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={close}
                        disabled={isPending}
                        className="rounded-lg p-1 text-sky-400 hover:bg-sky-50 hover:text-sky-600 disabled:opacity-50"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 p-6 transition hover:bg-sky-50">
                        <span className="material-symbols-outlined text-[36px] text-sky-500 mb-2">cloud_upload</span>
                        <p className="text-xs text-sky-600 font-medium text-center mb-3">{hint}</p>

                        <input
                            type="file"
                            id={inputId}
                            accept={accept}
                            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                            className="hidden"
                        />
                        <label
                            htmlFor={inputId}
                            className="cursor-pointer rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-sky-700 shadow-sm border border-sky-200 hover:bg-sky-50 transition"
                        >
                            Choose File
                        </label>

                        {selectedFile && (
                            <span className="mt-3 text-xs font-semibold text-sky-800 bg-sky-100 px-2.5 py-1 rounded-md max-w-full truncate">
                                {selectedFile.name}
                            </span>
                        )}
                    </div>

                    {isError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                            Failed to upload file. Please verify schema format and try again.
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={close}
                            disabled={isPending}
                            className="rounded-lg border border-sky-200 bg-white px-4 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-50 transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!selectedFile || isPending}
                            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-sky-300"
                        >
                            {isPending && (
                                <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                            )}
                            {isPending ? 'Uploading...' : 'Confirm Upload'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
