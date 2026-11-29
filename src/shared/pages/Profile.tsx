import {
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import {
  RefreshCw,
  UserRound,
} from "lucide-react";

import {
  PageHeader,
  Tabs,
  Button,
  EmptyState,
  Skeleton,
} from "../components";

import type {
  TabItem,
} from "../components";

import { useAuth } from
  "../../features/auth/context/useAuth";

import { getProfile } from
  "../profile/services/profileService";

import type {
  ProfileData,
  ProfileTab,
} from "../profile/types/profile";



import "../profile/profile.css";
import ProfileInformation from "../profile/components/ProfileInformation";
import ProfileNotifications from "../profile/components/ProfileNotifications";
import ProfileSecurity from "../profile/components/ProfileSecurity";
const tabs: TabItem<ProfileTab>[] = [
  {
    label: "Profile",
    value: "profile",
  },
  {
    label: "Security",
    value: "security",
  },
  {
    label: "Notifications",
    value: "notifications",
  },
];

const roleLabels = {
  user: "Consumer",
  zone: "Zone Administrator",
  enterprise: "Enterprise Administrator",
};

function isProfileTab(
  value: string | null
): value is ProfileTab {
  return (
    value === "profile" ||
    value === "security" ||
    value === "notifications"
  );
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export default function Profile() {
  const { session } = useAuth();

  const userId =
    session?.userId ?? "USR-001";

  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();

  const requestedTab =
    searchParams.get("tab");

  const activeTab: ProfileTab =
    isProfileTab(requestedTab)
      ? requestedTab
      : "profile";

  const [profile, setProfile] =
    useState<ProfileData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    const controller =
      new AbortController();

    async function fetchProfile() {
      setLoading(true);
      setError("");
      setProfile(null);

      try {
        const data = await getProfile(
          userId,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setProfile(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "Unable to load profile information."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchProfile();

    return () => {
      controller.abort();
    };
  }, [userId, refreshKey]);

  function handleTabChange(
    tab: ProfileTab
  ) {
    setSearchParams((previous) => {
      const next =
        new URLSearchParams(previous);

      next.set("tab", tab);

      return next;
    });
  }

  return (
    <div className="profile-page">

      <PageHeader
        title="My Profile"
        subtitle="Manage your personal information and account preferences."
        actions={
          <Button
            variant="secondary"
            disabled={loading}
            icon={<RefreshCw size={16} />}
            onClick={() =>
              setRefreshKey(
                (previous) => previous + 1
              )
            }
          >
            Refresh
          </Button>
        }
      />

      {loading ? (
        <div className="profile-card">
          <Skeleton
            width={72}
            height={72}
            rounded
          />

          <Skeleton width="45%" />

          <Skeleton width="65%" />

          <Skeleton count={4} height={44} />
        </div>
      ) : error ? (
        <div className="profile-card">
          <EmptyState
            title="Unable to load profile"
            description={error}
            action={
              <Button
                onClick={() =>
                  setRefreshKey(
                    (previous) => previous + 1
                  )
                }
              >
                Try again
              </Button>
            }
          />
        </div>
      ) : profile ? (
        <>
          <section className="profile-summary">

            <div className="profile-avatar">
              {getInitials(profile.name) ||
                <UserRound size={32} />}
            </div>

            <div className="profile-identity">
              <h2>{profile.name}</h2>

              <p>{profile.email}</p>

              <span>
                {roleLabels[profile.role]}
                {" · "}
                {profile.id}
              </span>
            </div>

          </section>

          <section className="profile-card">

            <Tabs
              items={tabs}
              activeTab={activeTab}
              onChange={handleTabChange}
              idPrefix="profile-tabs"
            />

            <div
              className="profile-tab-content"
              role="tabpanel"
              id={
                `profile-tabs-panel-${activeTab}`
              }
              aria-labelledby={
                `profile-tabs-tab-${activeTab}`
              }
            >
              {activeTab === "profile" && (
                <ProfileInformation
                  key={profile.id}
                  profile={profile}
                />
              )}

              {activeTab === "security" && (
                <ProfileSecurity />
              )}

              {activeTab === "notifications" && (
                <ProfileNotifications
                  key={profile.id}
                  preferences={
                    profile.notificationPreferences
                  }
                />
              )}
            </div>

          </section>
        </>
      ) : (
        <EmptyState
          title="Profile not available"
        />
      )}

    </div>
  );
}