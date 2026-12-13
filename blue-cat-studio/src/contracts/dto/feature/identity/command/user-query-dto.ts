/**
 * This is a TypeGen auto-generated file.
 * Any changes made to this file can be lost when this file is regenerated.
 */

import type { Role } from "../../../../enum/identity-domain/role";

export interface UserQueryDTO {
  searchTerm?: string;
  role?: Role;
  isActive?: boolean;
  pageNumber: number;
  pageSize: number;
}
