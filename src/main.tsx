import { StrictMode, Suspense } from "react";

import { createRoot } from "react-dom/client";

import { RouterProvider } from "react-router-dom";

import router from "./app/routes";

import ThemeProvider from "./shared/theme/ThemeProvider";

import AuthProvider from "./features/auth/context/AuthProvider";

import DisplayPolicyProvider from "./shared/policies/DisplayPolicyProvider";

import ToastProvider from "./shared/toast/ToastProvider";

import Loader from "./shared/components/Loader";

import "./shared/theme/theme.css";
import "./index.css";
import "./shared/components/components.css";
import "./shared/components/advanced.css";
import "./features/auth/auth.css";
import "./features/enterprise/enterprise.css";
import "./shared/i18n";
import hi from "./shared/i18n/locales/hi";
import {
  localizeVisibleText,
  translateHindi,
} from "./shared/i18n/localizeVisibleText";
import PermissionProvider from "./shared/permissions/PermissionProvider";

const hindiLabels = new Map(
  Object.entries(hi).map(([key, value]) => [key.toLowerCase(), value]),
);
localizeVisibleText((text) => translateHindi(text, hindiLabels));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <DisplayPolicyProvider>
        <PermissionProvider>
          <ToastProvider>
            <ThemeProvider>
              <Suspense
                fallback={<Loader fullPage message="Loading MDMS..." />}
              >
                <RouterProvider router={router} />
              </Suspense>
            </ThemeProvider>
          </ToastProvider>
        </PermissionProvider>
      </DisplayPolicyProvider>
    </AuthProvider>
  </StrictMode>,
);
