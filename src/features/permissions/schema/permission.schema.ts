import { z } from "zod";

export const permissionSchema = z.object({
  name: z.string().min(1),
  guard_name: z.string().optional(),
});
export type PermissionFormData = z.infer<typeof permissionSchema>;
export const permissionSearchSchema = z.object({
  page: z.number().optional(),
  perPage: z.number().optional(),
  sort: z.union([z.string(), z.array(z.string())]).optional(),
  filters: z
    .record(
      z.string(),
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.array(z.union([z.string(), z.number(), z.boolean()])),
      ]),
    )
    .optional(),
  include: z.array(z.string()).optional(),
  fields: z.record(z.string(), z.array(z.string())).optional(),
});
export const getPermissionByIdSchema = z.object({
  id: z.union([z.string().min(1), z.number()]),
  include: z.array(z.string()).optional(),
});
export const updatePermissionSchema = z.object({
  id: z.union([z.string().min(1), z.number()]),
  payload: permissionSchema.partial(),
});
