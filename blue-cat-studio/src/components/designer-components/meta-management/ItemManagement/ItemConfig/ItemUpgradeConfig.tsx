import { ItemQuality } from "../../../../../contracts/enum/meta-domain/item/item-quality";
import type { UpgradeConfigDTO } from "../../../../../contracts/dto/definition/meta-domain/upgrade-config-dto";
import type { UpgradeStepDTO } from "../../../../../contracts/dto/definition/meta-domain/upgrade-step-dto";
import { CustomSelect } from "../../../../common/CustomSelect/CustomSelect";

interface Props {
    itemId: string;
    config?: UpgradeConfigDTO;
    onChange: (config: UpgradeConfigDTO | undefined) => void;
}

// The DTO stores the quality a step starts FROM; designers pick the quality it upgrades TO.
const QUALITIES = Object.values(ItemQuality);
const TARGETS = QUALITIES.slice(1); // Medium, High: Low can't be a target
const toTarget = (from: ItemQuality) => QUALITIES[QUALITIES.indexOf(from) + 1];
const toFrom = (target: ItemQuality) => QUALITIES[QUALITIES.indexOf(target) - 1];

const PlusIcon = () => (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
    </svg>
);

export function ItemUpgradeConfig({ itemId, config, onChange }: Props) {
    const labelClass = "block text-xs font-semibold text-sky-700 uppercase tracking-wider mb-1.5";
    const inputClass = "w-full h-10 rounded-lg border border-sky-300 bg-sky-50/50 px-3 text-sm text-sky-900 outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 transition-all placeholder:text-sky-400";

    const steps = config?.steps ?? [];
    const setSteps = (next: UpgradeStepDTO[]) =>
        onChange({ steps: [...next].sort((a, b) => QUALITIES.indexOf(a.from) - QUALITIES.indexOf(b.from)) });
    const updateStep = (index: number, fields: Partial<UpgradeStepDTO>) =>
        setSteps(steps.map((s, i) => (i === index ? { ...s, ...fields } : s)));

    const usedTargets = steps.map(s => toTarget(s.from));
    const unusedTargets = TARGETS.filter(t => !usedTargets.includes(t));

    return (
        <section className="rounded-lg border border-sky-100 bg-white p-3">
            <label className={labelClass}>Upgrade Configuration</label>
            <label className="mb-3 flex items-center gap-2 text-xs text-sky-700">
                <input
                    type="checkbox"
                    checked={!!config}
                    onChange={(e) => onChange(e.target.checked ? { steps: [] } : undefined)}
                    className="rounded border-sky-300 text-sky-600"
                />
                Can be upgraded (raises quality and repairs to full durability)
            </label>

            {config && (
                <div className="flex flex-col gap-3">
                    {steps.map((step, index) => {
                        const target = toTarget(step.from);
                        return (
                            <div key={step.from} className="flex flex-col gap-2 rounded-md border border-sky-100 bg-sky-50/40 p-2.5">
                                <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                                    <div>
                                        <label className={labelClass}>Upgrade To ({step.from} → {target})</label>
                                        <CustomSelect
                                            value={target}
                                            onChange={(val) => updateStep(index, { from: toFrom(val as ItemQuality) })}
                                            options={TARGETS.filter(t => t === target || !usedTargets.includes(t))}
                                            placeholder="Target quality"
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Price</label>
                                        <input
                                            type="number"
                                            aria-label="Upgrade price"
                                            min={0}
                                            value={step.price}
                                            onChange={(e) => updateStep(index, { price: Number(e.target.value) })}
                                            className={inputClass}
                                            required
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        aria-label="Remove upgrade step"
                                        onClick={() => setSteps(steps.filter((_, i) => i !== index))}
                                        className="h-10 px-2 text-rose-600"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-sky-700">Materials</span>
                                    <button
                                        type="button"
                                        aria-label="Add upgrade material"
                                        title="Add material"
                                        onClick={() => updateStep(index, { materials: [...step.materials, { itemDefinitionID: itemId, materialItemDefinitionID: '', quantity: 1 }] })}
                                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-sky-200 bg-sky-50 text-sky-700 transition-colors hover:bg-sky-100 cursor-pointer"
                                    >
                                        <PlusIcon />
                                    </button>
                                </div>
                                {step.materials.map((material, mIndex) => (
                                    <div key={mIndex} className="grid grid-cols-[1fr_76px_auto] gap-2">
                                        <input
                                            aria-label="Upgrade material item ID"
                                            value={material.materialItemDefinitionID}
                                            onChange={(e) => updateStep(index, { materials: step.materials.map((m, i) => i === mIndex ? { ...m, materialItemDefinitionID: e.target.value } : m) })}
                                            className={inputClass}
                                            placeholder="Material item ID"
                                        />
                                        <input
                                            aria-label="Upgrade material quantity"
                                            type="number"
                                            min={1}
                                            value={material.quantity}
                                            onChange={(e) => updateStep(index, { materials: step.materials.map((m, i) => i === mIndex ? { ...m, quantity: Number(e.target.value) } : m) })}
                                            className={inputClass}
                                        />
                                        <button
                                            type="button"
                                            aria-label="Remove upgrade material"
                                            onClick={() => updateStep(index, { materials: step.materials.filter((_, i) => i !== mIndex) })}
                                            className="px-2 text-rose-600"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                                {step.materials.length === 0 && <p className="text-xs text-sky-500">No materials: gold only.</p>}
                            </div>
                        );
                    })}

                    {unusedTargets.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setSteps([...steps, { from: toFrom(unusedTargets[0]), price: 0, materials: [] }])}
                            className="inline-flex items-center gap-1.5 self-start rounded-md border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-100 cursor-pointer"
                        >
                            <PlusIcon />
                            Add upgrade step (to {unusedTargets[0]})
                        </button>
                    )}
                    {steps.length === 0 && <p className="text-xs text-sky-500">No steps yet: add one per quality jump.</p>}
                </div>
            )}
        </section>
    );
}
