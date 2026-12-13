import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { useImportRunDefinition } from '../../../api/hooks/useDesign';

const EXAMPLE_PAYLOAD = `{
  "run": { "id": "forest_run" },
  "levels": [
    { "levelNumber": 1, "roomDefinitionID": "forest_team_1a" },
    { "levelNumber": 1, "roomDefinitionID": "forest_team_1b" },
    { "levelNumber": 2, "roomDefinitionID": "forest_team_boss" }
  ]
}`;

export const RunManagement: React.FC = () => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [inputKey, setInputKey] = useState(0);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const { mutate: uploadRun, isPending } = useImportRunDefinition();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedFile(e.target.files?.[0] ?? null);
        setFeedback(null);
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile) return;

        uploadRun(selectedFile, {
            onSuccess: () => {
                setFeedback({ type: 'success', message: `${selectedFile.name} uploaded. Publish it from Definition Design to send it to the game.` });
                setSelectedFile(null);
                setInputKey((k) => k + 1);
            },
            onError: (err) => {
                const responseData = isAxiosError(err) ? err.response?.data : undefined;
                let errorMsg = 'Failed to upload the run definition.';
                if (responseData?.message) {
                    errorMsg = Array.isArray(responseData.message) ? responseData.message.join(', ') : responseData.message;
                }
                setFeedback({ type: 'error', message: errorMsg });
            },
        });
    };

    return (
        <div className="min-h-screen bg-sky-50/50 p-8 font-sans antialiased text-sky-950">
            <header className="mb-8 border-b border-sky-100 pb-5">
                <h1 className="text-2xl font-bold tracking-tight text-sky-950">Run Configuration</h1>
                <p className="mt-1.5 text-sm text-sky-600/80">Upload a team run: its levels and the rooms each level can use.</p>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full">
                <div className="rounded-xl border border-sky-100 bg-white p-6 shadow-sm">
                    <form onSubmit={handleUploadSubmit} className="flex flex-col gap-5">
                        <label className="text-xs font-bold uppercase tracking-wider text-sky-500">Run Definition File (.json)</label>
                        <input
                            key={inputKey}
                            type="file"
                            accept=".json,application/json"
                            onChange={handleFileChange}
                            className="block w-full text-sm text-sky-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-lg file:border-0
                                file:text-sm file:font-semibold
                                file:bg-sky-50 file:text-sky-700
                                hover:file:bg-sky-100 cursor-pointer"
                        />

                        {feedback && (
                            <div
                                className={`rounded-lg px-4 py-3 text-sm font-medium ${
                                    feedback.type === 'success'
                                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20'
                                        : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20'
                                }`}
                            >
                                {feedback.message}
                            </div>
                        )}

                        <div className="flex justify-end pt-2 border-t border-sky-100">
                            <button
                                type="submit"
                                disabled={!selectedFile || isPending}
                                className={`rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition ${
                                    selectedFile && !isPending ? 'hover:bg-sky-500 cursor-pointer' : 'opacity-50 cursor-not-allowed'
                                }`}
                            >
                                {isPending ? 'Uploading...' : 'Upload Run'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="rounded-xl border border-sky-100 bg-white p-6 shadow-sm">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-sky-500">File Format</h2>
                    <pre className="mt-3 overflow-x-auto rounded-lg bg-sky-950 p-4 font-mono text-xs leading-relaxed text-sky-100">{EXAMPLE_PAYLOAD}</pre>
                    <ul className="mt-4 list-disc space-y-1.5 pl-5 text-xs text-sky-700">
                        <li>Levels are numbered 1 to N with no gaps.</li>
                        <li>Every room must already exist and be a TeamSpace room.</li>
                        <li>A level with several rooms picks one of them at random for each run.</li>
                        <li>Uploading an existing run ID replaces all of its levels.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};
