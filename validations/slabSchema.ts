import { z } from "zod";
import { SlabOption } from "@/types/slab";

export const buildSlabSchema = (slabs: SlabOption[]) => {
  const shape: Record<string, z.ZodTypeAny> = {};

  slabs.forEach((slab) => {
    slab.additionalFields.forEach((field) => {
      let schema: z.ZodTypeAny;

      switch (field.type) {
        case "checkbox":
          schema = z.array(z.string());
          break;
        case "upload":
          schema = z.instanceof(File);
          break;
        default:
          schema = z.string();
      }

      shape[field.id.toString()] = schema.optional();
    });
  });

  return z.object({
    slab: z.object({
      slabId: z.string().min(1, "Please select a slab"),
       amount: z
      .number()
      .min(0, "Amount cannot be negative"),
      fields: z.object(shape),
    }),
  });
};
