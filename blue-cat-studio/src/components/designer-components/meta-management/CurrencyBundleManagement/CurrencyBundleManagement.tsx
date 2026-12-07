import React, { useState } from 'react';
import {
  useCreateCurrencyBundle,
  useDeleteCurrencyBundle,
  useDesignAllCurrencyBundles,
  useUpdateCurrencyBundle,
} from '../../../../api/hooks/useDesign';
import { CurrencyBundleType } from '../../../../contracts/enum/meta-domain/currency/currency-bundle-type';
import type { CurrencyBundleDefinitionDTO } from '../../../../contracts/dto/definition/meta-domain/currency-bundle-definition-dto';
import type { UpsertCurrencyBundleDefinitionDTO } from '../../../../contracts/dto/feature/design/command/upsert-currency-bundle-definition-dto';
import { enumToIndex, enumToString } from '../../../../utils/enum-helper';
import { CustomSelect } from '../../../common/CustomSelect/CustomSelect';

interface FormState {
  amount: number | '';
  price: number | '';
  type: CurrencyBundleType;
  expiredAt: string; // datetime-local value, in the browser's time zone
}

// Server stores UTC but may omit the "Z"; treat a bare timestamp as UTC
const parseUtc = (value: Date | string): Date => {
  const text = String(value);
  return new Date(/Z|[+-]\d\d:?\d\d$/.test(text) ? text : `${text}Z`);
};

const toLocalInput = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const emptyForm = (): FormState => ({
  amount: '',
  price: '',
  type: CurrencyBundleType.Small,
  expiredAt: toLocalInput(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
});

const formatVnd = (price: number) => `${price.toLocaleString('vi-VN')} VND`;

const inputClass =
  'w-full rounded-lg border border-sky-200 bg-sky-50/20 px-3 py-2 text-sm text-sky-900 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-100';

export const CurrencyBundleManagement: React.FC = () => {
  const { data, isLoading, isError, refetch } = useDesignAllCurrencyBundles();
  const createMutation = useCreateCurrencyBundle();
  const updateMutation = useUpdateCurrencyBundle();
  const deleteMutation = useDeleteCurrencyBundle();

  // null = modal closed, '' = creating, otherwise the id being edited
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const now = Date.now();

  const openCreate = () => {
    setForm(emptyForm());
    setEditingId('');
  };

  const openEdit = (bundle: CurrencyBundleDefinitionDTO) => {
    setForm({
      amount: bundle.amount,
      price: bundle.price,
      type: enumToString(CurrencyBundleType, bundle.type) as CurrencyBundleType,
      expiredAt: toLocalInput(parseUtc(bundle.expiredAt)),
    });
    setEditingId(bundle.id);
  };

  const closeModal = () => {
    if (isSaving) return;
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.amount === '' || form.price === '' || !form.expiredAt) return;

    const dto = {
      amount: form.amount,
      price: form.price,
      // Server reads enums as numbers
      type: enumToIndex(CurrencyBundleType, form.type),
      expiredAt: new Date(form.expiredAt).toISOString(),
    } as unknown as UpsertCurrencyBundleDefinitionDTO;

    const onSuccess = () => setEditingId(null);
    if (editingId) updateMutation.mutate({ id: editingId, dto }, { onSuccess });
    else createMutation.mutate(dto, { onSuccess });
  };

  const handleDelete = (bundle: CurrencyBundleDefinitionDTO) => {
    if (!window.confirm(`Delete the ${bundle.amount}-coin bundle? This cannot be undone.`)) return;
    deleteMutation.mutate(bundle.id);
  };

  const bundles = [...(data ?? [])].sort(
    (a, b) => parseUtc(b.createdAt).getTime() - parseUtc(a.createdAt).getTime()
  );

  return (
    <div className="min-h-screen bg-sky-50/50 p-8 font-sans antialiased">
      {/* Header Section */}
      <header className="mb-8 flex items-end justify-between border-b border-sky-100 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-sky-950">Currency Bundles</h1>
          <p className="mt-1.5 text-sm text-sky-600/80">
            Coin packs players can buy with real money in the in-game shop.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-sky-200 bg-white px-4 text-sm font-semibold text-sky-800 shadow-sm transition hover:bg-sky-50 hover:text-sky-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px] text-sky-600">add</span>
          New Bundle
        </button>
      </header>

      {/* Bundle Table */}
      <div className="overflow-hidden rounded-xl border border-sky-100 bg-white shadow-sm">
        {isLoading ? (
          <div className="py-20 text-center text-sm font-medium text-sky-500">Loading currency bundles...</div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="rounded-md border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-700">
              Failed to load currency bundles.
            </span>
            <button
              onClick={() => refetch()}
              className="rounded-lg bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-700 transition hover:bg-sky-200"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-bold uppercase tracking-wider text-sky-800">
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Coins</th>
                  <th className="px-6 py-3.5">Price</th>
                  <th className="px-6 py-3.5">Created</th>
                  <th className="px-6 py-3.5">Expires</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-50">
                {bundles.length ? (
                  bundles.map((bundle) => {
                    const expiredAt = parseUtc(bundle.expiredAt);
                    const isExpired = expiredAt.getTime() <= now;
                    return (
                      <tr key={bundle.id} className="transition hover:bg-sky-50/40">
                        <td className="px-6 py-4 font-semibold text-sky-900">
                          {enumToString(CurrencyBundleType, bundle.type)}
                        </td>
                        <td className="px-6 py-4 text-sky-900">{bundle.amount.toLocaleString()}</td>
                        <td className="px-6 py-4 text-sky-900">{formatVnd(bundle.price)}</td>
                        <td className="px-6 py-4 text-sky-600">{parseUtc(bundle.createdAt).toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className={isExpired ? 'text-rose-600' : 'text-sky-600'}>
                            {expiredAt.toLocaleString()}
                          </span>
                          {isExpired && (
                            <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold uppercase text-rose-700">
                              Expired
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(bundle)}
                              aria-label={`Edit ${bundle.amount}-coin bundle`}
                              className="rounded-lg p-1.5 text-sky-600 transition hover:bg-sky-100"
                            >
                              <span className="material-symbols-outlined text-[18px]">edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(bundle)}
                              disabled={deleteMutation.isPending}
                              aria-label={`Delete ${bundle.amount}-coin bundle`}
                              className="rounded-lg p-1.5 text-rose-600 transition hover:bg-rose-50 disabled:opacity-40"
                            >
                              <span className="material-symbols-outlined text-[18px]">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-sm font-medium text-sky-400">
                      No currency bundles yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {editingId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <h3 className="text-lg font-bold text-sky-950">
                {editingId ? 'Edit Currency Bundle' : 'New Currency Bundle'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={isSaving}
                aria-label="Close"
                className="rounded-lg p-1 text-sky-400 hover:bg-sky-50 hover:text-sky-600 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <span className="mb-1 block text-xs font-semibold text-sky-800">Type (picks the shop icon)</span>
                <CustomSelect
                  value={form.type}
                  onChange={(val) => setForm((f) => ({ ...f, type: val as CurrencyBundleType }))}
                  options={Object.values(CurrencyBundleType)}
                  placeholder="Select type"
                />
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-sky-800">Coins</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  required
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value === '' ? '' : Number(e.target.value) }))}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-sky-800">Price (VND)</span>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value === '' ? '' : Number(e.target.value) }))}
                  className={inputClass}
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-sky-800">Expires at (your local time)</span>
                <input
                  type="datetime-local"
                  required
                  value={form.expiredAt}
                  onChange={(e) => setForm((f) => ({ ...f, expiredAt: e.target.value }))}
                  className={inputClass}
                />
              </label>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="rounded-lg border border-sky-200 bg-white px-4 py-2 text-xs font-semibold text-sky-700 transition hover:bg-sky-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:bg-sky-300"
                >
                  {isSaving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Bundle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};