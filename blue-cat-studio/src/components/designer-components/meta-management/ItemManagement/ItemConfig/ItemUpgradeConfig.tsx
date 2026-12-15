import { ItemQuality } from "../../../../../contracts/enum/meta-domain/item/item-quality";
import type { UpgradeConfigDTO } from "../../../../../contracts/dto/definition/meta-domain/upgrade-config-dto";
import type { UpgradeStepDTO } from "../../../../../contracts/dto/definition/meta-domain/upgrade-step-dto";
import { CustomSelect } from "../../../../common/CustomSelect/CustomSelect";

interface Props {
    itemId: string;
    config?: UpgradeConfigDTO;
    onChange: (config: UpgradeConfigDTO | undefined) => void;
}

// High is the top quality, so a step can only start from the qualities below it
const FROM_OPTIONS = Object.values(ItemQuality).filter(q => q !== ItemQuality.High);

export function ItemUpgradeConfig({ itemId, config, onChange }: Props) {
    const labelClass = "block text-xs font-semibold text-sky-700 uppercase tracking-wider mb-1.5";
    const inputClass = "w-full h-10 rounded-lg border border-sky-300 bg-sky-50/50 px-3 text-sm text-sky-900 outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 transition-all placeholder:text-sky-400";

    const steps = config?.steps ?? [];
    const setSteps = (next: UpgradeStepDTO[]) => onChange({ steps: next });
    const updateStep = (index: number, fields: Partial<UpgradeStepDTO>) =>
        setSteps(steps.map((s, i) => (i === index ? { ...s, ...fields } : s)));

    const unusedFrom = FROM_OPTIONS.filter(q => !steps.some(s => s.from === q));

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
                    {steps.map((step, index) => (
                        <div key={index} className="flex flex-col gap-2 rounded-md border border-sky-100 bg-sky-50/40 p-2.5">
                            <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                                <div>
                                    <label className={labelClass}>From Quality</label>
                                    <CustomSelect
                                        value={step.from}
                                        onChange={(val) => updateStep(index, { from: val as ItemQuality })}
                                        options={FROM_OPTIONS.filter(q => q === step.from || !steps.some(s => s.from === q))}
                                        placeholder="From quality"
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
                                    onClick={() => updateStep(index, { materials: [...step.materials, { itemDefinitionID: itemId, materialItemDefinitionID: '', quantity: 1 }] })}
                                    className="text-xs font-semibold text-sky-700"
                                >
                                    Add material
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
                    ))}

                    {unusedFrom.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setSteps([...steps, { from: unusedFrom[0], price: 0, materials: [] }])}
                            className="self-start text-xs font-semibold text-sky-700"
                        >
                            Add upgrade step
                        </button>
                    )}
                    {steps.length === 0 && <p className="text-xs text-sky-500">No steps: add one per quality jump.</p>}
                </div>
            )}
        </section>
    );
}
