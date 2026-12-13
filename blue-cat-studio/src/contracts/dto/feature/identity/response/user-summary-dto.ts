/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

import type { Role } from "../../../../enum/identity-domain/role";

export interface UserSummaryDTO {
  id: string;
  name: string;
  email?: string;
  role: Role;
  isActive: boolean;
  deactivationReason?: string;
  hasPassword: boolean;
  hasGoogle: boolean;
  createdAt: Date;
  lastLogin: Date;
}
