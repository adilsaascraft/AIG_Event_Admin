import { z } from "zod";

export const ExpenseCategorySchema = z.object({
  _id: z.string().optional(), // for Edit mode

  expenseCategoryName: z
    .string()
    .min(1, "Expense category name cannot be empty.")
    .max(50, "Expense category name cannot exceed 50 characters."),

  status: z
    .string()
    .min(1, "Status is required.")
    .max(30, "Status cannot exceed 30 characters."),
});

export type ExpenseCategoryValues = z.infer<typeof ExpenseCategorySchema>;


// Expense Head Schema

export const ExpenseHeadSchema = z.object({
  _id: z.string().optional(),

  expenseCategoryId: z
    .string()
    .min(1, "Expense category is required."),

  name: z
    .string()
    .min(1, "Expense head name cannot be empty.")
    .max(50, "Expense head name cannot exceed 50 characters."),

  // 💰 Amount
  amount: z.coerce
    .number()
    .min(0, "Amount cannot be negative.")
    .finite("Amount must be a valid number."),

  unit: z.coerce.number().transform(() => 1),

  unitType: z
    .string()
    .min(1, "Unit type cannot be empty.")
    .max(50, "Unit type cannot exceed 50 characters."),

 gstTax: z.coerce
  .number()
  .refine((val) => [0, 5, 12, 18, 28, 40, 60].includes(val), {
    message: "Invalid GST rate. Allowed values: 0, 5, 12, 18, 28 , 40, 60.",
  }),

  status: z
    .string()
    .min(1, "Status is required.")
    .max(30, "Status cannot exceed 30 characters."),
});

export type ExpenseHeadValues = z.infer<typeof ExpenseHeadSchema>;


// Record Expense Schema

export const RecordExpenseSchema = z.object({
  _id: z.string().optional(),

  companyName: z
    .string()
    .min(1, "Company name is required.")
    .max(100, "Company name cannot exceed 100 characters."),
  contactPersonName: z
    .string()
    .min(1, "Contact person name is required.")
    .max(50, "Contact person name cannot exceed 50 characters."),

  contactPersonMobile: z
    .string()
    .regex(/^\d{10}$/, "Mobile number must be 10 digits."),

  contactPersonEmail: z
    .string()
    .email("Invalid email address."),

  invoiceNumber: z
    .string()
    .min(1, "Invoice number is required.")
    .max(50, "Invoice number cannot exceed 50 characters."),

  dateTime: z.coerce.date({
      message: "date time is required",
    }),

  // 💰 Amount
  amount: z.coerce
    .number()
    .min(0, "Amount cannot be negative.")
    .finite("Amount must be a valid number."),
});

export type RecordExpenseValues = z.infer<typeof RecordExpenseSchema>;




// All Expenses Schema

export const AllExpensesSchema = z.object({
  _id: z.string().optional(),
  expenseHeadId: z.string().optional(),
  eventId: z.string().optional(),
  expenseCategoryId: z.string().optional(),

  
  name: z
    .string()
    .min(1, "Expense name is required.")
    .max(100, "Expense name cannot exceed 100 characters."),

  
  baseAmount: z.coerce
    .number()
    .min(0, "Amount cannot be negative.")
    .finite("Amount must be a valid number."),

  
  unit: z.coerce
    .number()
    .min(0, "Unit cannot be negative.")
    .finite("Unit must be a valid number."),

  
  unitType: z
    .string()
    .min(1, "Unit type is required.")
    .max(50, "Unit type cannot exceed 50 characters."),

  
  gstTax: z.coerce
  .number()
  .refine((val) => [0, 5, 12, 18, 28, 40, 60].includes(val), {
    message: "Invalid GST rate. Allowed values: 0, 5, 12, 18, 28 , 40, 60.",
  }),
  date: z.coerce.date({
      message: "date is required",
    }),
    description: z
    .string()
    .min(1, "Short Description is required.")
    .max(100, "Short Description cannot exceed 100 characters."),

});

export type AllExpensesValues = z.infer<typeof AllExpensesSchema>;



// Record Income Schema 

export const RecordIncomeSchema = z.object({
  _id: z.string().optional(),

  // Optional sponsor reference
  sponsorId: z.string().min(1, "Sponsor  Required"),

  // 💰 Amount Received
  amountReceived: z.coerce
    .number()
    .min(1, "Amount must be greater than 0")
    .finite("Amount must be a valid number"),

  dateTime: z.coerce.date({
      message: "date time is required",
    }),

  // 🔢 UTR Number
  utrNumber: z
    .string()
    .min(1, "UTR number is required")
    .max(100, "UTR number cannot exceed 100 characters"),
});

export type RecordIncomeValues = z.infer<typeof RecordIncomeSchema>;




// Income Schema 

export const IncomeSchema = z.object({
  _id: z.string().optional(),

  // Optional sponsor reference
  sponsorId: z.string().min(1, "Sponsor  Required"),

  // 💰 Amount Received
  purposedAmount: z.coerce
    .number()
    .min(1, "Amount must be greater than 0")
    .finite("Amount must be a valid number"),

    // 💰 Amount Received
  receivedAmount: z.coerce
    .number().optional(),

  dateTime: z.coerce.date({
      message: "date time is required",
    }),

  // Note
  note: z
    .string()
    .min(1, "Note is required")
    .max(1000, "Note cannot exceed 1000 characters"),
});

export type IncomeValues = z.infer<typeof IncomeSchema>;



// Expense Note Schema 



export const NoteFormSchema = z.object({
  _id: z.string().optional(), // for Edit mode

  termAndCondition: z
    .string()
    .min(1, 'Term and condition required.')
    .max(1000, 'Term and condition can not exceed 1000 characters.'),

    note: z
    .string()
    .min(1, 'Note is required.')
    .max(1000, 'Note can not exceed 1000 characters.'),

   bankDetail: z
    .string()
    .min(1, 'Bank detail is required.')
    .max(1000, 'Bank detail can not exceed 1000 characters.'),


 
})

export type NoteFormValues = z.infer<typeof NoteFormSchema>

