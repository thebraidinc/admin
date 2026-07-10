export type FieldType =
  | "text"
  | "textarea"
  | "select"
  | "radio"
  | "checkbox"
  | "date"
  | "number"
  | "tel"
  | "email";

export type Field = {
  id: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  helpText?: string;
  sensitive?: boolean; // render with autoComplete="off", no localStorage/autosave
};

export type Section = {
  id: string;
  title: string;
  fields: Field[];
};

export const CATEGORY_META: Record<
  string,
  { label: string; blurb: string }
> = {
  dv_survivor: {
    label: "Domestic Violence Survivor",
    blurb: "Confidential support for survivors of domestic violence.",
  },
  recovery: {
    label: "Recovery Support",
    blurb: "Financial assistance for individuals in addiction recovery.",
  },
  unemployment: {
    label: "Unemployment / Financial Hardship",
    blurb: "Assistance for individuals facing job loss or financial hardship.",
  },
  other: {
    label: "Other Need",
    blurb: "General hardship assistance not covered by another category.",
  },
};

const HOUSEHOLD: Section = {
  id: "household",
  title: "Household Information",
  fields: [
    { id: "full_name", label: "Full legal name", type: "text", required: true },
    { id: "dob", label: "Date of birth", type: "date", required: true },
    { id: "phone", label: "Phone number (safe to contact)", type: "tel", required: true },
    { id: "email", label: "Email", type: "email", required: true },
    {
      id: "household_size",
      label: "Number of people in household",
      type: "number",
      required: true,
    },
    {
      id: "monthly_income",
      label: "Total monthly household income",
      type: "number",
      required: true,
      helpText: "Include all sources: wages, benefits, child support, etc.",
    },
    {
      id: "housing_status",
      label: "Current housing status",
      type: "select",
      required: true,
      options: [
        "Stable housing",
        "At risk of losing housing",
        "Currently homeless / shelter",
        "Staying with family or friends",
        "Other",
      ],
    },
  ],
};

const NEED_STATEMENT: Section = {
  id: "need",
  title: "Statement of Need",
  fields: [
    {
      id: "assistance_type",
      label: "What type of assistance are you requesting?",
      type: "checkbox",
      required: true,
      options: [
        "Rent / mortgage assistance",
        "Utility assistance",
        "Food assistance",
        "Transportation",
        "Childcare",
        "Medical / prescription costs",
        "Other",
      ],
    },
    {
      id: "amount_requested",
      label: "Amount requested (if known)",
      type: "number",
    },
    {
      id: "need_description",
      label: "Briefly describe your current situation and need",
      type: "textarea",
      required: true,
    },
  ],
};

const RECOVERY_SECTION: Section = {
  id: "recovery",
  title: "Recovery Information",
  fields: [
    {
      id: "in_program",
      label: "Are you currently enrolled in a recovery program?",
      type: "radio",
      required: true,
      options: ["Yes", "No"],
    },
    { id: "program_name", label: "Program / provider name (if applicable)", type: "text" },
    {
      id: "sobriety_date",
      label: "Sobriety date (if applicable, approximate is fine)",
      type: "date",
    },
    {
      id: "case_manager_contact",
      label: "Case manager or sponsor name & contact (optional)",
      type: "text",
    },
  ],
};

const UNEMPLOYMENT_SECTION: Section = {
  id: "employment",
  title: "Employment Information",
  fields: [
    {
      id: "employment_status",
      label: "Current employment status",
      type: "select",
      required: true,
      options: ["Unemployed", "Underemployed", "Recently laid off", "Unable to work"],
    },
    { id: "last_employer", label: "Most recent employer", type: "text" },
    { id: "last_work_date", label: "Last date of employment", type: "date" },
    {
      id: "seeking_work",
      label: "Are you currently seeking employment?",
      type: "radio",
      options: ["Yes", "No", "Actively in job training"],
    },
  ],
};

const DV_SECTION: Section = {
  id: "safety",
  title: "Safety & Confidential Information",
  fields: [
    {
      id: "safe_contact_method",
      label: "Safest way to reach you",
      type: "select",
      required: true,
      options: ["Phone call", "Text message", "Email only", "In-person only"],
      sensitive: true,
    },
    {
      id: "ok_to_leave_voicemail",
      label: "Is it safe to leave a voicemail?",
      type: "radio",
      required: true,
      options: ["Yes", "No"],
      sensitive: true,
    },
    {
      id: "current_safety",
      label: "Are you currently in a safe location?",
      type: "radio",
      required: true,
      options: ["Yes", "No", "Unsure"],
      sensitive: true,
    },
    {
      id: "protective_order",
      label: "Do you have an active protective order?",
      type: "radio",
      options: ["Yes", "No", "In process"],
      sensitive: true,
    },
    {
      id: "advocate_contact",
      label: "Are you currently working with a DV advocate or agency?",
      type: "text",
      helpText: "Optional. Name of agency or advocate, if any.",
      sensitive: true,
    },
    {
      id: "safety_notes",
      label: "Anything else our team should know to keep you safe?",
      type: "textarea",
      sensitive: true,
    },
  ],
};

export const CATEGORY_SECTIONS: Record<string, Section[]> = {
  dv_survivor: [DV_SECTION, HOUSEHOLD, NEED_STATEMENT],
  recovery: [HOUSEHOLD, RECOVERY_SECTION, NEED_STATEMENT],
  unemployment: [HOUSEHOLD, UNEMPLOYMENT_SECTION, NEED_STATEMENT],
  other: [HOUSEHOLD, NEED_STATEMENT],
};
