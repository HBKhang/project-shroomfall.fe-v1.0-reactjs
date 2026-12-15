import React, { useState } from 'react';
import { PasswordInput } from '../../common/PasswordInput/PasswordInput';
import { isAxiosError } from 'axios';
import { useIdentity } from '../../../api/hooks/useIdentity';

interface ChangePasswordModalProps {
  onClose: () => void;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-sky-200 px-3 py-2 text-sm text-sky-950 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100';

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ onClose }) => {
  const { changePassword } = useIdentity();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword || !newPassword.trim()) {
      setError('Please fill in every password field.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => setDone(true),
        onError: (err) => {
          const message = isAxiosError(err) ? err.response?.data?.message : undefined;
          setError(Array.isArray(message) ? message.join(', ') : message || 'Failed to change the password.');
        },
      },
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-sky-100 pb-3">
          <h3 id="change-password-title" className="text-lg font-bold text-sky-950">
            Change Password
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
            <p className="text-sm text-sky-800">Your password has been changed.</p>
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
              Current password
              <PasswordInput
                autoComplete="current-password"
                autoFocus
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={INPUT_CLASS}
                wrapperClassName="mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-sky-800">
              New password
              <PasswordInput
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={INPUT_CLASS}
                wrapperClassName="mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-sky-800">
              Confirm new password
              <PasswordInput
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={INPUT_CLASS}
                wrapperClassName="mt-1"
              />
            </label>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={changePassword.isPending}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {changePassword.isPending ? 'Saving...' : 'Change Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
