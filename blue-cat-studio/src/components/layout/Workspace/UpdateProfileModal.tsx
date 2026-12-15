import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { useIdentity } from '../../../api/hooks/useIdentity';
import { Gender } from '../../../contracts/enum/entity-domain/gender';
import type { UpdateProfileDTO } from '../../../contracts/dto/feature/identity/command/update-profile-dto';
import { CustomSelect } from '../../common/CustomSelect/CustomSelect';

interface UpdateProfileModalProps {
  currentName: string;
  onClose: () => void;
}

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-sky-200 px-3 py-2 text-sm text-sky-950 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100';

// There is no "get profile" endpoint, so gender and date of birth start empty: an empty field is left unchanged on the server
export const UpdateProfileModal: React.FC<UpdateProfileModalProps> = ({ currentName, onClose }) => {
  const { updateProfile } = useIdentity();
  const [name, setName] = useState(currentName);
  const [gender, setGender] = useState('');
  const [dob, setDob] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    // null = keep the current value (the server skips null fields)
    const dto = {
      name: name.trim(),
      gender: gender || null,
      dob: dob ? new Date(`${dob}T00:00:00Z`) : null,
    } as unknown as UpdateProfileDTO;

    updateProfile.mutate(dto, {
      onSuccess: () => setDone(true),
      onError: (err) => {
        const message = isAxiosError(err) ? err.response?.data?.message : undefined;
        setError(Array.isArray(message) ? message.join(', ') : message || 'Failed to update the profile.');
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-profile-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-sky-100 pb-3">
          <h3 id="update-profile-title" className="text-lg font-bold text-sky-950">
            Update Profile
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 text-sky-400 transition hover:bg-sky-50 hover:text-sky-700 cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {done ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-sky-800">
              Your profile has been updated. The name in the header changes the next time you log in.
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <label className="block text-xs font-semibold text-sky-800">
              Name
              <input
                type="text"
                autoComplete="name"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <div className="text-xs font-semibold text-sky-800">
              Gender
              <div className="mt-1">
                <CustomSelect
                  value={gender}
                  onChange={setGender}
                  options={Object.values(Gender)}
                  placeholder="Keep current"
                />
              </div>
            </div>

            <label className="block text-xs font-semibold text-sky-800">
              Date of birth
              <input
                type="date"
                value={dob}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDob(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>

            <p className="text-[11px] text-sky-500">Leave gender or date of birth empty to keep the current value.</p>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateProfile.isPending}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {updateProfile.isPending ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
