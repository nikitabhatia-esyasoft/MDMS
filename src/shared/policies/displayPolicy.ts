export interface DisplayPolicy {
  language: "en" | "hi";
  timezone: string;
  currency: string;
}

export const DEFAULT_DISPLAY_POLICY: DisplayPolicy = {
  language: "en",
  timezone: "Asia/Kolkata",
  currency: "INR",
};

let currentPolicy: DisplayPolicy = {
  ...DEFAULT_DISPLAY_POLICY,
};

export function normalizeDisplayPolicy(policy: DisplayPolicy): DisplayPolicy {
  let timezone = policy.timezone;

  try {
    new Intl.DateTimeFormat("en-IN", {
      timeZone: timezone,
    });
  } catch {
    timezone = DEFAULT_DISPLAY_POLICY.timezone;
  }

  return {
    language: policy.language === "hi" ? "hi" : "en",

    timezone,

    currency: "INR",
  };
}

export function getDisplayPolicy(): DisplayPolicy {
  return currentPolicy;
}

export function setDisplayPolicy(policy: DisplayPolicy) {
  currentPolicy = normalizeDisplayPolicy(policy);
}

export function resetDisplayPolicy() {
  currentPolicy = {
    ...DEFAULT_DISPLAY_POLICY,
  };
}

export const DISPLAY_POLICY_CHANGED = "mdms:display-policy-changed";
