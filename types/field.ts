export type FieldType = "input" | "textarea" | "checkbox" | "select";


export interface FormField {
id: string;
type: FieldType;
label: string;
placeholder?: string;
options?: string[]; // for select
value?: any;
}