/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

import type { RunDefinitionDTO } from "./run-definition-dto";
import type { RunLevelDTO } from "./run-level-dto";

export interface RunDefinitionDetailDTO extends RunDefinitionDTO {
  levels: RunLevelDTO[];
}
