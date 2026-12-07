/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

import type { ComponentInstanceDTO } from "../../../abstraction/component-instance-dto";
import type { Gender } from "../../../../enum/entity-domain/gender";

export interface OwnershipInstanceDTO extends ComponentInstanceDTO {
  userID: string;
  personalRoomID: string;
  name: string;
  birthDate?: Date;
  gender: Gender;
}
