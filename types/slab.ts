export type SlabOption = {
  _id: string;
  slabName: string;
  amount: number;
  endDate: string;
  needAdditionalInfo: boolean;
  additionalFields: SlabAdditionalField[];
};

export type SlabAdditionalField = {
  id: number;
  type: "textbox" | "upload" | "radio" | "checkbox" | "date";
  label: string;
  extension?: string;
  options?: { id: number; label: string }[];
};
