import { z } from "zod";
import { DynamicField } from "@/types/dynamic-form";

export const buildDynamicSchema = (fields: DynamicField[]) => {
  const dynamicShape: Record<string, z.ZodTypeAny> = {};

  fields.forEach((field) => {
    let fieldSchema: z.ZodTypeAny;

    switch (field.type) {
      /* -------------------------------------------------- */
      /* CHECKBOX */
      /* -------------------------------------------------- */
      case "checkbox": {
        let checkboxSchema = z.array(z.string());

        if (field.minSelected) {
          checkboxSchema = checkboxSchema.min(
            field.minSelected,
            `Select at least ${field.minSelected} options`
          );
        }

        if (field.maxSelected) {
          checkboxSchema = checkboxSchema.max(
            field.maxSelected,
            `Select at most ${field.maxSelected} options`
          );
        }

        fieldSchema = field.required
          ? checkboxSchema
          : checkboxSchema.optional();
        break;
      }

      /* -------------------------------------------------- */
      /* INPUT */
      /* -------------------------------------------------- */
      case "input": {
        // FILE INPUT
        if (field.inputTypes === "file") {
          let fileSchema = z.instanceof(File, {
            message: "File is required",
          });

          // Allowed extensions
          if (field.fileUploadTypes) {
            const allowedTypes = field.fileUploadTypes
              .split(",")
              .map((t) => t.trim().toLowerCase());

            fileSchema = fileSchema.refine(
              (file) =>
                allowedTypes.some((ext) =>
                  file.name.toLowerCase().endsWith(`.${ext}`)
                ),
              {
                message: `Allowed file types: ${allowedTypes.join(", ")}`,
              }
            );
          }

          // Max file size (MB)
          if (field.maxFileSize) {
            const maxSize = field.maxFileSize;
            fileSchema = fileSchema.refine(
              (file) =>
                file.size <= maxSize * 1024 * 1024,
              {
                message: `File size must be under ${maxSize}MB`,
              }
            );
          }

          fieldSchema = field.required
            ? fileSchema
            : fileSchema.optional();
          break;
        }

        // NORMAL INPUT
        let stringSchema = z.string();

        if (field.minLength) {
          stringSchema = stringSchema.min(
            field.minLength,
            `Minimum ${field.minLength} characters required`
          );
        }

        if (field.maxLength) {
          stringSchema = stringSchema.max(
            field.maxLength,
            `Maximum ${field.maxLength} characters allowed`
          );
        }

        fieldSchema = field.required
          ? stringSchema
          : stringSchema.optional();
        break;
      }

      /* -------------------------------------------------- */
      /* TEXTAREA / SELECT / RADIO / DATE */
      /* -------------------------------------------------- */
      case "textarea":
      case "select":
      case "radio":
      case "date": {
        let stringSchema = z.string();

        if (field.minLength) {
          stringSchema = stringSchema.min(
            field.minLength,
            `Minimum ${field.minLength} characters required`
          );
        }

        if (field.maxLength) {
          stringSchema = stringSchema.max(
            field.maxLength,
            `Maximum ${field.maxLength} characters allowed`
          );
        }

        fieldSchema = field.required
          ? stringSchema
          : stringSchema.optional();
        break;
      }

      /* -------------------------------------------------- */
      /* FALLBACK */
      /* -------------------------------------------------- */
      default:
        fieldSchema = field.required ? z.any() : z.any().optional();
    }

    dynamicShape[field.id] = fieldSchema;
  });

  return z.object({
    dynamic: z.object(dynamicShape),
  });
};
