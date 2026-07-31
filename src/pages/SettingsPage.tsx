import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MagnifyingGlass, BellSimple, List, Moon, Sun, GlobeSimple,
  ShieldCheck, Sparkle, SignOut, TrashSimple, DownloadSimple,
  Eye, EyeSlash, CircleNotch, UserCircle, PaintBrush, SidebarSimple,
  EnvelopeSimple, DeviceMobile, Newspaper, ClockCounterClockwise,
  ChartLineUp, Notebook, type Icon,
} from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import Sidebar, { useSidebarToggle } from "@/components/Sidebar";
import Footer from "@/components/Footer";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { FadeUp, PageTransition } from "@/components/motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { applyDarkMode } from "@/lib/theme";
import { toast } from "sonner";
import {
  useProfile,
  useUserSettings,
  type ProfileData,
  type UserSettings,
} from "@/hooks/queries";

const ACCENT = "#7c6ce5";

const tabs = ["Profile", "Appearance", "Notifications", "Privacy", "AI Preferences"] as const;
type Tab = (typeof tabs)[number];
const tabIcons: Record<Tab, Icon> = {
  Profile: UserCircle,
  Appearance: PaintBrush,
  Notifications: BellSimple,
  Privacy: ShieldCheck,
  "AI Preferences": Sparkle,
};
const tabDescriptions: Record<Tab, string> = {
  Profile: "Your personal information and account details.",
  Appearance: "Customize the look and feel of your learning environment.",
  Notifications: "Decide how and when Lumina reaches out to you.",
  Privacy: "Control who sees your profile and learning activity.",
  "AI Preferences": "Fine-tune how Lumina AI personalizes your learning.",
};

const defaultSettings: UserSettings = {
  dark_mode: false,
  language: "en",
  compact_sidebar: false,
  email_notifs: true,
  push_notifs: true,
  weekly_digest: false,
  course_reminders: true,
  profile_public: true,
  show_progress: true,
  ai_suggestions: true,
  ai_auto_notes: false,
  ai_difficulty: "adaptive",
};

const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { openSearch } = useSearchModal();
  const { toggleSidebar } = useSidebarToggle();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("Profile");
  const [saving, setSaving] = useState(false);

  const { data: profileData, isLoading: profileLoading } = useProfile();
  const { data: settingsData, isLoading: settingsLoading } = useUserSettings();
  const loading = profileLoading || settingsLoading;

  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    username: "",
    email: "",
    bio: "",
    avatar_url: null,
  });

  // Seed the editable form once the cached profile arrives
  useEffect(() => {
    if (profileData) setProfile(profileData);
  }, [profileData]);

  const settings = settingsData ?? defaultSettings;

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        username: profile.username || null,
        bio: profile.bio || null,
      } as never)
      .eq("id", user.id);

    setSaving(false);
    if (error) {
      toast.error(error.message);
    } else {
      queryClient.setQueryData<ProfileData>(["profile", user.id], profile);
      toast.success("Profile saved.");
    }
  };

  const saveSetting = async <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    if (!user) return;
    // Optimistically update the shared cache (also drives dark mode via AuthContext)
    queryClient.setQueryData<UserSettings | null>(["user-settings", user.id], (prev) => ({
      ...(prev ?? defaultSettings),
      [key]: value,
    }));
    if (key === "dark_mode") applyDarkMode(!!value);
    const { error } = await supabase
      .from("user_settings")
      .update({ [key]: value } as never)
      .eq("user_id", user.id);
    if (error) toast.error(error.message);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const ActiveIcon = tabIcons[activeTab];

  return (
    <div className="min-h-screen flex bg-glow">
      <Sidebar />

      <div className="flex-1 lg:ml-56 flex flex-col bg-background/80">
        <header className="h-14 lg:h-16 border-b border-border/40 bg-card/70 backdrop-blur-2xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 gap-3">
          <button
            onClick={() => toggleSidebar()}
            className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <List size={20} />
          </button>
          <div className="flex-1 max-w-md">
            <button
              onClick={openSearch}
              className="w-full h-9 lg:h-10 pl-9 lg:pl-10 pr-3 lg:pr-4 rounded-xl bg-muted/80 text-sm text-muted-foreground text-left flex items-center gap-2 hover:bg-muted transition-colors relative border border-transparent hover:border-border/60"
            >
              <MagnifyingGlass size={16} className="absolute left-3 text-muted-foreground" />
              <span className="flex-1 truncate hidden sm:inline">Search settings...</span>
              <span className="flex-1 truncate sm:hidden">Search...</span>
              <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded-md border border-border bg-card px-1.5 font-mono text-[10px] font-medium text-muted-foreground shadow-sm">⌘K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <button className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <BellSimple size={20} />
            </button>
            <div className="hidden sm:block"><UserAvatar showName /></div>
            <div className="sm:hidden"><UserAvatar /></div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <PageTransition>
          <FadeUp className="mb-6 lg:mb-8 max-w-5xl">
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-foreground tracking-tight">Settings</h1>
            <p className="mt-1.5 text-muted-foreground text-sm">
              Manage your account, preferences, and learning experience.
            </p>
          </FadeUp>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <CircleNotch size={24} className="animate-spin" style={{ color: ACCENT }} />
            </div>
          ) : (
            <FadeUp delay={0.08} className="grid grid-cols-1 md:grid-cols-[210px_1fr] gap-4 lg:gap-8 max-w-5xl">
              {/* Tab rail */}
              <div>
                <div className="flex md:flex-col gap-0.5 overflow-x-auto no-scrollbar pb-2 md:pb-0 relative">
                  {tabs.map((tab) => {
                    const TabIcon = tabIcons[tab];
                    const active = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`relative flex items-center gap-2.5 px-3 py-2 md:py-[9px] rounded-lg text-[13px] transition-colors whitespace-nowrap md:w-full z-10 ${
                          active
                            ? "text-foreground font-medium"
                            : "text-muted-foreground font-normal hover:text-foreground"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="settings-tab"
                            className="absolute inset-0 rounded-lg bg-secondary ring-1 ring-inset ring-border/60"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          />
                        )}
                        <TabIcon
                          size={17}
                          weight={active ? "fill" : "regular"}
                          className="relative z-10 shrink-0"
                          style={active ? { color: ACCENT } : undefined}
                        />
                        <span className="relative z-10">{tab}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="hidden md:block pt-3 mt-3 border-t border-border/70 space-y-0.5">
                  <button className="w-full flex items-center gap-2.5 px-3 py-[9px] rounded-lg text-[13px] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                    <DownloadSimple size={17} />
                    Export data
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-3 py-[9px] rounded-lg text-[13px] text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-colors"
                  >
                    <SignOut size={17} />
                    Sign out
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="bg-card rounded-2xl border border-border/80 shadow-premium overflow-hidden">
                {/* Section header */}
                <div className="px-5 sm:px-7 pt-6 pb-5 border-b border-border/60 flex items-center gap-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${ACCENT}14` }}
                  >
                    <ActiveIcon size={20} weight="duotone" style={{ color: ACCENT }} />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-semibold text-foreground leading-tight">{activeTab}</h2>
                    <p className="text-[13px] text-muted-foreground mt-0.5">{tabDescriptions[activeTab]}</p>
                  </div>
                </div>

                <div className="px-5 sm:px-7 py-2">
                  {activeTab === "Profile" && (
                    <div className="py-4">
                      <div className="flex items-center gap-5 pb-6 border-b border-border/60">
                        {profile.avatar_url ? (
                          <img
                            src={profile.avatar_url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            width={64}
                            height={64}
                            className="w-16 h-16 rounded-full object-cover ring-1 ring-border"
                          />
                        ) : (
                          <div
                            className="w-16 h-16 rounded-full flex items-center justify-center ring-1 ring-border"
                            style={{ backgroundColor: `${ACCENT}14` }}
                          >
                            <span className="text-lg font-semibold" style={{ color: ACCENT }}>{initials}</span>
                          </div>
                        )}
                        <div>
                          <button className="h-9 px-4 rounded-lg border border-border bg-card text-[13px] font-medium text-foreground hover:bg-muted transition-colors">
                            Upload photo
                          </button>
                          <p className="text-xs text-muted-foreground mt-2">JPG, PNG or GIF. Max 2MB.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6">
                        <Field label="Full name">
                          <input
                            type="text"
                            value={profile.full_name}
                            onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                            className="settings-input"
                          />
                        </Field>
                        <Field label="Username">
                          <input
                            type="text"
                            value={profile.username}
                            onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))}
                            className="settings-input"
                          />
                        </Field>
                        <Field label="Email address" className="sm:col-span-2" hint="Contact support to change your email.">
                          <input
                            type="email"
                            value={profile.email}
                            disabled
                            className="settings-input opacity-60 cursor-not-allowed"
                          />
                        </Field>
                        <Field label="Bio" className="sm:col-span-2">
                          <textarea
                            value={profile.bio}
                            onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                            rows={3}
                            placeholder="A few words about yourself…"
                            className="settings-input h-auto py-2.5 resize-none"
                          />
                        </Field>
                      </div>

                      <div className="flex justify-end pt-6 pb-4">
                        <button
                          onClick={saveProfile}
                          disabled={saving}
                          className="h-10 px-5 rounded-lg text-white text-[13px] font-medium transition-all disabled:opacity-70 flex items-center gap-2 active:scale-[0.98]"
                          style={{ backgroundColor: ACCENT, boxShadow: "0 4px 14px rgba(124,108,229,0.35)" }}
                        >
                          {saving && <CircleNotch size={15} className="animate-spin" />}
                          Save changes
                        </button>
                      </div>
                    </div>
                  )}

                  {activeTab === "Appearance" && (
                    <div className="divide-y divide-border/60">
                      <SettingRow
                        icon={settings.dark_mode ? Moon : Sun}
                        title="Dark mode"
                        description="Switch between light and dark theme."
                      >
                        <Toggle checked={settings.dark_mode} onChange={(v) => saveSetting("dark_mode", v)} />
                      </SettingRow>

                      <SettingRow icon={GlobeSimple} title="Language" description="Choose your preferred interface language.">
                        <select
                          value={settings.language}
                          onChange={(e) => saveSetting("language", e.target.value)}
                          className="h-9 px-3 pr-8 rounded-lg bg-card border border-border text-[13px] text-foreground focus:outline-none focus:ring-2 focus:ring-[#7c6ce5]/25 focus:border-[#7c6ce5]/50 appearance-none cursor-pointer"
                        >
                          <option value="en">English</option>
                          <option value="fr">Français</option>
                          <option value="es">Español</option>
                          <option value="ar">العربية</option>
                        </select>
                      </SettingRow>

                      <SettingRow icon={SidebarSimple} title="Compact sidebar" description="Reduce sidebar width for more content space.">
                        <Toggle checked={settings.compact_sidebar} onChange={(v) => saveSetting("compact_sidebar", v)} />
                      </SettingRow>
                    </div>
                  )}

                  {activeTab === "Notifications" && (
                    <div className="divide-y divide-border/60">
                      <SettingRow icon={EnvelopeSimple} title="Email notifications" description="Receive course updates and reminders via email.">
                        <Toggle checked={settings.email_notifs} onChange={(v) => saveSetting("email_notifs", v)} />
                      </SettingRow>

                      <SettingRow icon={DeviceMobile} title="Push notifications" description="Get real-time alerts in your browser.">
                        <Toggle checked={settings.push_notifs} onChange={(v) => saveSetting("push_notifs", v)} />
                      </SettingRow>

                      <SettingRow icon={Newspaper} title="Weekly digest" description="A summary of your learning activity sent every Monday.">
                        <Toggle checked={settings.weekly_digest} onChange={(v) => saveSetting("weekly_digest", v)} />
                      </SettingRow>

                      <SettingRow icon={ClockCounterClockwise} title="Course reminders" description="Nudges to continue courses you haven't visited in a while.">
                        <Toggle checked={settings.course_reminders} onChange={(v) => saveSetting("course_reminders", v)} />
                      </SettingRow>
                    </div>
                  )}

                  {activeTab === "Privacy" && (
                    <div>
                      <div className="divide-y divide-border/60">
                        <SettingRow
                          icon={settings.profile_public ? Eye : EyeSlash}
                          title="Public profile"
                          description="Allow other learners to view your profile and courses."
                        >
                          <Toggle checked={settings.profile_public} onChange={(v) => saveSetting("profile_public", v)} />
                        </SettingRow>

                        <SettingRow icon={ChartLineUp} title="Show progress" description="Display your course progress on your public profile.">
                          <Toggle checked={settings.show_progress} onChange={(v) => saveSetting("show_progress", v)} />
                        </SettingRow>
                      </div>

                      <div className="my-5 rounded-xl border border-destructive/20 bg-destructive/[0.03] p-4 sm:p-5">
                        <h3 className="text-[13px] font-semibold text-foreground">Danger zone</h3>
                        <p className="text-[13px] text-muted-foreground mt-0.5 mb-4">Irreversible actions on your account.</p>
                        <div className="flex flex-wrap gap-2.5">
                          <button className="h-9 px-4 rounded-lg border border-border bg-card text-[13px] font-medium text-foreground hover:bg-muted transition-colors flex items-center gap-2">
                            <DownloadSimple size={15} />
                            Download my data
                          </button>
                          <button className="h-9 px-4 rounded-lg border border-destructive/30 text-[13px] font-medium text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2">
                            <TrashSimple size={15} />
                            Delete account
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "AI Preferences" && (
                    <div className="divide-y divide-border/60">
                      <SettingRow icon={Sparkle} title="AI suggestions" description="Show personalized tips and recommended next steps inside courses.">
                        <Toggle checked={settings.ai_suggestions} onChange={(v) => saveSetting("ai_suggestions", v)} />
                      </SettingRow>

                      <SettingRow icon={Notebook} title="Auto-generated notes" description="Let AI create summary notes after each lesson.">
                        <Toggle checked={settings.ai_auto_notes} onChange={(v) => saveSetting("ai_auto_notes", v)} />
                      </SettingRow>

                      <SettingRow icon={ChartLineUp} title="Difficulty adaptation" description="Choose whether AI adjusts course difficulty from your quiz scores.">
                        <div className="flex p-0.5 rounded-lg bg-muted border border-border/60">
                          {(["adaptive", "manual"] as const).map((mode) => {
                            const selected = settings.ai_difficulty === mode;
                            return (
                              <button
                                key={mode}
                                onClick={() => saveSetting("ai_difficulty", mode)}
                                className={`relative h-8 px-4 rounded-[7px] text-[12.5px] font-medium capitalize transition-colors ${
                                  selected ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                {selected && (
                                  <motion.span
                                    layoutId="difficulty-pill"
                                    className="absolute inset-0 rounded-[7px] bg-card shadow-sm ring-1 ring-border/60"
                                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                  />
                                )}
                                <span className="relative z-10">{mode}</span>
                              </button>
                            );
                          })}
                        </div>
                      </SettingRow>
                    </div>
                  )}
                </div>
              </div>
            </FadeUp>
          )}

          <Footer />
          </PageTransition>
        </main>
      </div>
    </div>
  );
};

/* ── Reusable pieces ─────────────────────────────────────────────── */

function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="text-[13px] font-medium text-foreground mb-1.5 block">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}

function SettingRow({
  icon: RowIcon,
  title,
  description,
  children,
}: {
  icon: Icon;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-3 py-4">
      <RowIcon size={19} weight="duotone" className="text-muted-foreground/80 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-[13.5px] font-medium text-foreground">{title}</p>
        <p className="text-[13px] text-muted-foreground mt-0.5">{description}</p>
      </div>
      <div className="shrink-0 ml-auto">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-[22px] rounded-full transition-colors duration-200 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c6ce5]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        checked ? "" : "bg-muted border border-border"
      }`}
      style={checked ? { backgroundColor: ACCENT } : undefined}
    >
      <span
        className={`absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-all duration-200 ${
          checked ? "left-[calc(100%-20px)]" : "left-[2px]"
        }`}
      />
    </button>
  );
}

export default SettingsPage;
