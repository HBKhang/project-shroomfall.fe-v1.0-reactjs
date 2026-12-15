/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

import type { ItemQuality } from "../../../enum/meta-domain/item/item-quality";
import type { RequiredMaterialDTO } from "./required-material-dto";

export interface UpgradeStepDTO {
  from: ItemQuality;
  price: number;
  materials: RequiredMaterialDTO[];
}
