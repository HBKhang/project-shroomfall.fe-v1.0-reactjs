import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { useAdminUsers, useUpdateUserRole, useUpdateUserStatus } from '../../../api/hooks/useAdmin';
import { Role } from '../../../contracts/enum/identity-domain/role';
import { CustomSelect } from '../../common/CustomSelect/CustomSelect';
import { enumToIndex, enumToString } from '../../../utils/enum-helper';
import type { UserSummaryDTO } from '../../../contracts/dto/feature/identity/response/user-summary-dto';

const PAGE_SIZE = 10;
// Mirrors the 500 character limit on User.Deactivate
const REASON_MAX_LENGTH = 500;

const ALL_ROLES = 'All roles';
const ALL_STATUSES = 'All statuses';
const ACTIVE = 'Active';
const INACTIVE = 'Inactive';

const inputClass =
  'w-full rounded-lg border border-sky-200 bg-sky-50/20 px-4 py-2 text-sm text-sky-900 placeholder-sky-400 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100';
const labelClass = 'text-[11px] font-bold uppercase tracking-wider text-sky-700';

const formatDate = (value: Date | string) => new Date(value).toLocaleString();

const getErrorMessage = (err: unknown, fallback: string) => {
  const message = isAxiosError(err) ? err.response?.data?.message : undefined;
  return Array.isArray(message) ? message.join(', ') : message || fallback;
};

export const UserManagement: React.FC = () => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(ALL_ROLES);
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES);
  const [pageNumber, setPageNumber] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [deactivating, setDeactivating] = useState<UserSummaryDTO | null>(null);
  const [reason, setReason] = useState('');

  const { data, isLoading, isError, isFetching, refetch } = useAdminUsers({
    searchTerm: search.trim() || undefined,
    // Server enums are numeric
    role: roleFilter === ALL_ROLES ? undefined : (enumToIndex(Role, roleFilter) as unknown as Role),
    isActive: statusFilter === ALL_STATUSES ? undefined : statusFilter === ACTIVE,
    pageNumber,
    pageSize: PAGE_SIZE,
  });
  const { mutate: updateRole, isPending: isRolePending } = useUpdateUserRole();
  const { mutate: updateStatus, isPending: isStatusPending } = useUpdateUserStatus();

  const totalPages = data ? Math.max(1, Math.ceil(data.totalCount / PAGE_SIZE)) : 1;
  const isBusy = isRolePending || isStatusPending;

  // Any filter change goes back to the first page
  const changeFilter = (apply: () => void) => {
    apply();
    setPageNumber(1);
  };

  const handleRoleChange = (user: UserSummaryDTO, value: string) => {
    if (value === enumToString(Role, user.role)) return;
    if (!window.confirm(`Change ${user.name}'s role to ${value}? They will need to sign in again.`)) return;

    setError(null);
    updateRole(
      { id: user.id, dto: { role: enumToIndex(Role, value) as unknown as Role } },
      { onError: (err) => setError(getErrorMessage(err, 'Failed to change the role.')) },
    );
  };

  const handleActivate = (user: UserSummaryDTO) => {
    setError(null);
    updateStatus(
      { id: user.id, dto: { isActive: true } },
      { onError: (err) => setError(getErrorMessage(err, 'Failed to activate the account.')) },
    );
  };

  const openDeactivate = (user: UserSummaryDTO) => {
    setError(null);
    setReason('');
    setDeactivating(user);
  };

  const handleDeactivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deactivating) return;

    updateStatus(
      { id: deactivating.id, dto: { isActive: false, reason: reason.trim() || undefined } },
      {
        onSuccess: () => setDeactivating(null),
        onError: (err) => {
          setDeactivating(null);
          setError(getErrorMessage(err, 'Failed to deactivate the account.'));
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-sky-50/50 p-8 font-sans antialiased text-sky-950">
      <header className="mb-8 border-b border-sky-100 pb-5">
        <h1 className="text-2xl font-bold tracking-tight text-sky-950">User Management</h1>
        <p className="mt-1.5 text-sm text-sky-600/80">
          Find accounts, change their role, and activate or deactivate them. Deactivated players are kicked from the game and emailed.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-sky-100 bg-white p-5 shadow-sm">
        <label className="flex min-w-64 flex-1 flex-col gap-1.5">
          <span className={labelClass}>Search</span>
          <input
            type="search"
            value={search}
            onChange={(e) => changeFilter(() => setSearch(e.target.value))}
            placeholder="Name, email or user ID"
            className={inputClass}
          />
        </label>
        <div className="flex w-48 flex-col gap-1.5">
          <span className={labelClass}>Role</span>
          <CustomSelect
            value={roleFilter}
            onChange={(val) => changeFilter(() => setRoleFilter(val))}
            options={[ALL_ROLES, ...Object.values(Role)]}
            placeholder="Role"
          />
        </div>
        <div className="flex w-48 flex-col gap-1.5">
          <span className={labelClass}>Status</span>
          <CustomSelect
            value={statusFilter}
            onChange={(val) => changeFilter(() => setStatusFilter(val))}
            options={[ALL_STATUSES, ACTIVE, INACTIVE]}
            placeholder="Status"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-sky-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-sky-100 bg-sky-50/70 px-6 py-3">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
            Accounts {data ? `(${data.totalCount})` : ''}
          </span>
          {isFetching && !isLoading && <span className="text-xs text-sky-400">Refreshing...</span>}
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-sm font-medium text-sky-500">Loading users...</div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="text-sm font-medium text-amber-700 bg-amber-50 px-3 py-1.5 rounded-md border border-amber-200">
              Failed to load users.
            </span>
            <button
              onClick={() => refetch()}
              className="rounded-lg bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-200 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="py-20 text-center text-sm font-medium text-sky-500">No users match these filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sky-100 text-[11px] font-bold uppercase tracking-wider text-sky-700">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Sign-in</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Created / Last sign-in</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-50">
                {data.items.map((user) => (
                  <tr key={user.id} className="align-top">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-sky-950">{user.name}</div>
                      <div className="text-xs text-sky-600">{user.email ?? 'No email'}</div>
                      <div className="font-mono text-[11px] text-sky-400">{user.id}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-sky-700">
                      {[user.hasPassword && 'Email', user.hasGoogle && 'Google'].filter(Boolean).join(', ') || '-'}
                    </td>
                    <td className="w-44 px-6 py-4">
                      <CustomSelect
                        value={enumToString(Role, user.role)}
                        onChange={(val) => handleRoleChange(user, val)}
                        options={Object.values(Role)}
                        placeholder="Role"
                      />
                    </td>
                    <td className="px-6 py-4">
                      {user.isActive ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                          Active
                        </span>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className="w-fit rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
                            Inactive
                          </span>
                          {user.deactivationReason && (
                            <span className="max-w-56 text-xs text-sky-600">{user.deactivationReason}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-sky-700">
                      <div>{formatDate(user.createdAt)}</div>
                      <div className="text-sky-400">{formatDate(user.lastLogin)}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {user.isActive ? (
                        <button
                          onClick={() => openDeactivate(user)}
                          disabled={isBusy}
                          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivate(user)}
                          disabled={isBusy}
                          className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-sky-100 px-6 py-3 text-xs text-sky-700">
          <span>
            Page {pageNumber} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber <= 1}
              className="rounded-lg bg-sky-100 px-3 py-1 font-semibold text-sky-700 transition hover:bg-sky-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPageNumber((p) => Math.min(totalPages, p + 1))}
              disabled={pageNumber >= totalPages}
              className="rounded-lg bg-sky-100 px-3 py-1 font-semibold text-sky-700 transition hover:bg-sky-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {deactivating && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/40 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deactivate-title"
        >
          <form onSubmit={handleDeactivate} className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-xl">
            <h3 id="deactivate-title" className="border-b border-sky-100 pb-3 text-lg font-bold text-sky-950">
              Deactivate {deactivating.name}
            </h3>
            <p className="mt-4 text-sm text-sky-700">
              The player is kicked from the game and cannot sign in until the account is activated again.
            </p>
            <label className="mt-4 flex flex-col gap-1.5">
              <span className={labelClass}>
                Reason <span className="font-normal normal-case text-sky-400">(optional, shown to the user)</span>
              </span>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={REASON_MAX_LENGTH}
                rows={3}
                autoFocus
                className={inputClass}
              />
            </label>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeactivating(null)}
                className="rounded-lg border border-sky-200 bg-white px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isStatusPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-500 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isStatusPending ? 'Deactivating...' : 'Deactivate'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
