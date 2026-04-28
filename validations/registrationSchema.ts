import { z } from "zod";

export const ConferenceRegistrationSchema = z.object({
  _id: z.string().optional(), // for edit mode
  regNum: z.string().min(1, "Registration number is required"), // fixed name
  name: z.string().min(1, { message: "Full name is required" }), // renamed from fullName
  category: z.string().min(1, "Category is required"), // from registrationSlabId.slabName
  mobile: z.string().regex(/^\d{10}$/, {
    message: "Mobile number must be 10 digits",
  }), // renamed from mobileNo
  email: z.string().email({ message: "Invalid email address" }),
  state: z.string().min(1, { message: "State is required" }),
  city: z.string().min(1, { message: "City is required" }),
  createdAt: z.string().min(1, "Date is required"), // renamed from date
});

export type ConferenceRegistrationValues = z.infer<typeof ConferenceRegistrationSchema>;


// Slab Schema

export const SlabSchema = z
  .object({
    _id: z.string().optional(),
    slabName: z.string().min(1, "Slab name is required.").max(100),

    amount: z
      .preprocess(
        (val) => (val === "" || val === null ? undefined : Number(val)),
        z.number().min(0)
      )
      .optional(),

    AccompanyAmount: z
      .preprocess(
        (val) => (val === "" || val === null ? undefined : Number(val)),
        z.number().min(0)
      )
      .optional(),

    startDateTime: z.coerce.date({
      message: "Start date time is required",
    }),
    endDateTime: z.coerce.date({
      message: "End date time is required",
    }),
    status: z
      .string()
      .min(1, 'Status is required.')
      .max(30, 'Status cannot exceed 30 characters.'),

    needAdditionalInfo: z.boolean().default(false),

    // -------------------------------
    // UPDATED additionalFields schema
    // -------------------------------
    additionalFields: z
      .array(
        z.object({
          id: z.number(),
          type: z.enum(["textbox", "upload", "radio", "checkbox", "date"]),

          // Label for all field types
          label: z.string().optional(),

          // Upload only
          extension: z.string().optional(),

          // Radio or Checkbox options
          options: z
            .array(
              z.object({
                id: z.number(),
                label: z.string(),
              })
            )
            .optional(),
        })
      )
      .optional(),
  })
  // ✅ Required validation (after optional)
  .refine((data) => data.startDateTime, {
    message: "Start date & time is required",
    path: ["startDateTime"],
  })

  .refine((data) => data.endDateTime, {
    message: "End date & time is required",
    path: ["endDateTime"],
  })

  // ✅ Logical validation
  .refine(
    (data) =>
      data.startDateTime &&
      data.endDateTime &&
      data.endDateTime > data.startDateTime,
    {
      message: "End date must be after Start date",
      path: ["endDateTime"],
    }
  );
  
export type SlabValues = z.infer<typeof SlabSchema>;




// banquet schema

export const BanquetSchema = z.object({
  _id: z.string().optional(),
  banquetslabName: z.string().min(1, "Banquet slab name is required.").max(100),
  amount: z.number().min(0),
  startDate: z.string().min(1, 'start date required'),
  endDate: z.string().min(1, 'end date required'),
  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type BanquetValues = z.infer<typeof BanquetSchema>;






// workshop category schema and types
export const WorkshopCategorySchema = z.object({
  _id: z.string().optional(), // for edit mode

  workshopCategoryName: z
    .string()
    .min(1, ' workshop category name cannot be empty.')
    .max(50, ' workshop category name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type WorkshopCategoryValues = z.infer<typeof WorkshopCategorySchema>;


// Card Profile Schema

export const CardProfileSchema = z.object({
  _id: z.string().optional(), // for edit mode

  CardProfileName: z
    .string()
    .min(1, "Card profile cannot be empty.")
    .max(50, "Card profile cannot exceed 50 characters."),

  status: z
    .string()
    .min(1, "Status is required.")
    .max(30, "Status cannot exceed 30 characters."),
});

export type CardProfileValues = z.infer<typeof CardProfileSchema>;





export const AssignProfileSchema = z.object({
  cardProfileId: z
    .string()
    .min(1, "Card Profile is required."),

  eventRegistrationId: z
    .array(z.string().min(1))
    .min(1, "Select at least one delegate."),
});

export type AssignProfileValues = z.infer<typeof AssignProfileSchema>;





// workshop schema
export const WorkshopSchema = z.object({
  _id: z.string().optional(), // for edit mode

  workshopName: z
    .string()
    .min(1, "Workshop name is required.")
    .max(100, "Workshop name cannot exceed 100 characters."),

  workshopCategory: z
    .string()
    .min(1, "Workshop category is required.")
    .max(50, "Workshop category cannot exceed 50 characters."),

  hallName: z
    .string()
    .min(1, "Hall name is required.")
    .max(100, "Hall name cannot exceed 100 characters."),
  workshopRegistrationType: z.string().optional(),

  amount: z
    .preprocess(
      (val) => (val === "" || val === null ? undefined : Number(val)),
      z
        .number({ invalid_type_error: "Amount must be a number." })
        .min(0, "Amount must be at least 0.")
    ),


  maxRegAllowed: z
    .preprocess(
      (val) => (val === "" || val === null ? undefined : Number(val)),
      z
        .number({ invalid_type_error: "Max registrations must be a number." })
        .min(1, "At least 1 registration allowed.")
    ),

  startDate: z.string({ required_error: "Start date is required." }),
  startTime: z.string({ required_error: "Start time is required." }),

  endDate: z.string({ required_error: "End date is required." }),
  endTime: z.string({ required_error: "End time is required." }),
  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),

  isEventRegistrationRequired: z.boolean({
    required_error: "Event registration requirement must be specified.",
  }),
});

export type WorkshopValues = z.infer<typeof WorkshopSchema>;





// discount code schema
export const DiscountCodeSchema = z.object({
  _id: z.string().optional(), // for edit mode

  codeName: z
    .string()
    .min(1, "Discount code name is required.")
    .max(20, "Discount code name cannot exceed 20 characters."),

  discountType: z
    .string()
    .min(1, "Discount type is required.")
    .max(20, "Discount type cannot exceed 20 characters."),


  discount: z
    .preprocess(
      (val) => (val === "" || val === null ? undefined : Number(val)),
      z
        .number({ invalid_type_error: "Input must be a number." })
        .min(0, "Input must be at least 0.")
    ),


  redemptionLimit: z
    .preprocess(
      (val) => (val === "" || val === null ? undefined : Number(val)),
      z
        .number({ invalid_type_error: "Redemption limit must be a number." })
        .min(1, "At least 1 redemption number required.")
    ),

  startDate: z.string({ required_error: "Start date is required." }),
  startTime: z.string({ required_error: "Start time is required." }),

  endDate: z.string({ required_error: "End date is required." }),
  endTime: z.string({ required_error: "End time is required." }),

});

export type DiscountCodeValues = z.infer<typeof DiscountCodeSchema>;




// meal preferences schema and types
export const MealPreferenceSchema = z.object({
  _id: z.string().optional(), // for edit mode

  mealName: z
    .string()
    .min(1, ' meal name cannot be empty.')
    .max(50, ' meal name cannot exceed 50 characters.'),

  status: z
    .string()
    .min(1, 'Status is required.')
    .max(30, 'Status cannot exceed 30 characters.'),
});

export type MealPreferenceValues = z.infer<typeof MealPreferenceSchema>;



// term and condition schema and types
export const RegistrationConditionSchema = z.object({
  _id: z.string().optional(), // for edit mode

  description: z
    .string()
    .min(1, ' description cannot be empty.'),

});

export type RegistrationConditionValues = z.infer<typeof RegistrationConditionSchema>;



// ✅ Zod schema matching backend
export const RegistrationSettingSchema = z
  .object({
    attendeeRegistration: z.boolean().default(false),
    accompanyRegistration: z.boolean().default(false),
    workshopRegistration: z.boolean().default(false),
    banquetRegistration: z.boolean().default(false),
    eventRegistrationStartDate: z.date().optional(),
    eventRegistrationEndDate: z.date().optional(),
    regClosedMessage: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.eventRegistrationStartDate ||
      !data.eventRegistrationEndDate ||
      data.eventRegistrationEndDate >= data.eventRegistrationStartDate,
    {
      message: "End date cannot be before start date",
      path: ["eventRegistrationEndDate"],
    }
  );

export type RegistrationSettingValues = z.infer<typeof RegistrationSettingSchema>;





// Create User Schema
export const UserFormSchema = z
  .object({
    _id: z.string().optional(), // For Edit mode

    prefix: z
      .string()
      .trim()
      .min(1, "Prefix is required.")
      .max(10, "Prefix cannot exceed 10 characters."),

    name: z
      .string()
      .trim()
      .min(1, "Name cannot be empty.")
      .max(50, "Name cannot exceed 50 characters."),

    affiliation: z
      .string()
      .trim()
      .min(1, "Affiliation is required.")
      .max(100, "Affiliation cannot exceed 100 characters."),

    designation: z
      .string()
      .trim()
      .min(1, "Designation is required."),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(50, "Email cannot exceed 50 characters."),

    mobile: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number"),

    // ✅ MCI Fields
    mciRegistered: z.enum(["yes", "no"]),
    mciNumber: z.string().trim().optional(),
    mciState: z.string().trim().optional(),

    // ✅ Additional Profile Fields
    department: z
      .string()
      .trim()
      .min(1, "Department is required"),

    gender: z
      .string()
      .trim()
      .min(1, "Gender is required"),

    address: z
      .string()
      .trim()
      .min(1, "Address is required"),

    country: z
      .string()
      .trim()
      .min(1, "Country is required.")
      .max(50, "Country cannot exceed 50 characters."),

    state: z
      .string()
      .trim()
      .min(1, "State is required"),

    city: z
      .string()
      .trim()
      .min(1, "City is required"),

    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Please enter a valid 6-digit pincode"),

    // ✅ Password Fields
    password: z.string().optional(),
    confirmPassword: z.string().optional(),

    // ✅ Terms
    termAndCondition: z.boolean().optional(),
  })

  // ✅ All conditional logic here
  .superRefine((data, ctx) => {
    const isCreateMode = !data._id;

    // 🔐 Password validation (create OR if updating password)
    if (isCreateMode || data.password) {
      if (!data.password) {
        ctx.addIssue({
          path: ["password"],
          message: "Password is required",
          code: z.ZodIssueCode.custom,
        });
      } else {
        if (data.password.length < 6) {
          ctx.addIssue({
            path: ["password"],
            message: "Password must be at least 6 characters",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[A-Z]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one uppercase letter",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[a-z]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one lowercase letter",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[0-9]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one number",
            code: z.ZodIssueCode.custom,
          });
        }
        if (!/[@$!%*?&#]/.test(data.password)) {
          ctx.addIssue({
            path: ["password"],
            message: "Must contain at least one special character",
            code: z.ZodIssueCode.custom,
          });
        }
      }

      // 🔁 Confirm password match
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          path: ["confirmPassword"],
          message: "Passwords do not match",
          code: z.ZodIssueCode.custom,
        });
      }
    }

    // 📜 Terms (only required on create)
    if (isCreateMode && !data.termAndCondition) {
      ctx.addIssue({
        path: ["termAndCondition"],
        message: "You must accept Terms & Conditions",
        code: z.ZodIssueCode.custom,
      });
    }

    // 🏥 MCI conditional validation
    if (data.mciRegistered === "yes") {
      if (!data.mciNumber) {
        ctx.addIssue({
          path: ["mciNumber"],
          message: "MCI registration number is required",
          code: z.ZodIssueCode.custom,
        });
      }

      if (!data.mciState) {
        ctx.addIssue({
          path: ["mciState"],
          message: "MCI registration state is required",
          code: z.ZodIssueCode.custom,
        });
      }
    }
  });

export type UserFormValues = z.infer<typeof UserFormSchema>;







// Static Event Registration Schema

export const EventRegistrationFormSchema = z.object({
  _id: z.string().optional(),

  // 🔹 Core User Mapping
  userId: z.string().min(1, "User is required"),
  prefix: z.string().min(1, "Prefix is required"),
  name: z.string().min(1, "Full name is required"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Invalid email"),
  mobile: z.string().min(8, "Phone number is required"),

  // 🔹 Professional Info
  affiliation: z.string().min(1, "Affiliation is required"),
  designation: z.string().min(1, "Designation is required"),
  department: z.string().optional(),

  // 🔹 Address Info
  address: z.string().min(1, "Primary address is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  pincode: z
    .string()
    .min(4, "Postal code must be at least 4 digits")
    .max(10, "Postal code must be at most 10 digits")
    .regex(/^\d+$/, "Postal code must contain only numbers"),

  // 🔹 Medical Info (NEW from API)
  mciRegistered: z.enum(["yes", "no"]).optional(),
  mciNumber: z.string().optional(),
  mciState: z.string().optional(),

  // 🔹 Dynamic Fields
  dynamic: z.record(z.any()),

  // 🔹 Pricing Slab
  slab: z.object({
    slabId: z.string().min(1, "Slab is required"),
    amount: z.number().min(0),
    fields: z.record(z.any()),
  }),
});

export type EventRegistrationFormValues =
  z.infer<typeof EventRegistrationFormSchema>;





// Accompany Schema
export const AccompanyRegistrationFormSchema = z.object({
  _id: z.string().optional(),

  userId: z.string().min(1, "User is required"),
  eventId: z.string().min(1, "Event is required"),
  eventRegistrationId: z
    .string()
    .min(1, "Event Registration is required"),

  accompanies: z
    .array(
      z.object({
        fullName: z.string().min(1, "Full Name is required"),

        relation: z.string().min(1, "Relation is required"),

        gender: z.string().min(1, "Gender is required"),

        age: z
          .number()
          .min(0, "Age must be valid"),

        // ✅ REQUIRED because backend stores it per accompany
       amount: z
  .number()
  .min(0, "Amount must be a positive number")
  .optional(),

      })
    )
    .min(1, "At least one accompany is required"),
});

export type AccompanyRegistrationFormValues =
  z.infer<typeof AccompanyRegistrationFormSchema>;



// Banquet Registration Schema

export const BanquetRegistrationFormSchema = z.object({
  banquetId: z.string().min(1, "Banquet is required"),
  userId: z.string(),
  eventId: z.string(),
  eventRegistrationId: z.string(),

  banquets: z.array(
    z.object({
      bookFor: z.enum(["SELF", "ACCOMPANY", "OTHER"]),

      userId: z.string().optional(),

      accompanyParentId: z.string().optional(),
      accompanySubId: z.string().optional(),

      otherName: z.string().optional(),

      amount: z.number().min(0, "Amount must be positive"),
    })
  ).min(1, "At least one banquet attendee is required"),
});

export type BanquetRegistrationFormValues =
  z.infer<typeof BanquetRegistrationFormSchema>;



  

  // Workshop Registration Schema

  export const WorkshopRegistrationFormSchema = z.object({
    userId: z.string(),
    eventId: z.string(),
    eventRegistrationId: z.string(),

    registrationType: z.enum(['Free', 'Paid']),

    workshops: z
      .array(
        z.object({
          workshopIds: z.string(),
          amount: z.number().min(0),
        })
      )
      .min(1, 'Select at least one workshop'),
  })

  export type WorkshopRegistrationFormValues = z.infer<
    typeof WorkshopRegistrationFormSchema
  >
