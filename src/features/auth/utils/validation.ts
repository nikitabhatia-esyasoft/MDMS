export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailRules = {
  required: "Email address is required",

  pattern: {
    value: EMAIL_PATTERN,
    message: "Enter a valid email address",
  },
};

export const loginPasswordRules = {
  required: "Password is required",
};

export const resetPasswordRules = {
  required: "New password is required",

  minLength: {
    value: 8,
    message: "Use at least 8 characters",
  },

  maxLength: {
    value: 128,
    message: "Use at most 128 characters",
  },

  validate: {
    uppercase: (value: string) =>
      /[A-Z]/.test(value) || "Include an uppercase letter",

    lowercase: (value: string) =>
      /[a-z]/.test(value) || "Include a lowercase letter",

    number: (value: string) => /[0-9]/.test(value) || "Include a number",

    special: (value: string) =>
      /[^A-Za-z0-9\s]/.test(value) || "Include a special character",
  },
};
