export type DynamicField = {
  id: string;
  type: "input" | "textarea" | "select" | "radio" | "checkbox" | "date";
  label: string;
  placeholder?: string;
  required: boolean;
  description?: string;
  defaultValue?: any;

  // input-specific
  inputTypes?: string;
  minLength?: number;
  maxLength?: number;

  // file-specific
  fileUploadTypes?: string;
  maxFileSize?: number; // MB

  // options-based
  options?: string[];

  // checkbox-specific
  minSelected?: number;
  maxSelected?: number;
};
