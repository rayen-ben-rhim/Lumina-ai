import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Bell, Menu, Moon, Sun, Globe, Shield, Zap,
  LogOut, Trash2, Download, Eye, EyeOff, Loader2, Check,
} from "lucide-react";
import Sidebar, { useSidebarToggle } from "@/components/Sidebar";
import Footer from "@/components/Footer";
import UserAvatar from "@/components/UserAvatar";
import { useSearchModal } from "@/components/SearchModal";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const tabs = ["Profile", "Appearance", "Notifications", "Privacy", "AI Preferences"] as const;
type Tab = (typeof tabs)[number];
const tabIcons: Record<Tab, React.ElementType> = {
  Profile: Eye,
  Appearance: Sun,
  Notifications: Bell,
  Privacy: Shield,
  "AI Preferences": Zap,
};

interface ProfileData {
  full_name: string;
  username: string;
  email: string;
  bio: string;
  avatar_url: string | null;
}

interface SettingsData {
  dark_mode: boolean;
  language: string;
  compact_sidebar: boolean;
  email_notifs: boolean;
  push_notifs: boolean;
  weekly_digest: boolean;
  course_reminders: boolean;
  profile_public: boolean;
  show_progress: boolean;
  ai_suggestions: boolean;
  ai_auto_notes: boolean;
  ai_difficulty: "adaptive" | "manual";
}

const defaultSettings: SettingsData = {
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
  const [activeTab, setActiveTab] = useState<Tab>("Profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    username: "",
    email: "",
    bio: "",
    avatar_url: null,
  });

  const [settings, setSettings] = useState<SettingsData>(defaultSettings);

  useEffect(() => {
    if (!user) return;

    async function load() {
      const [{ data: prof }, { data: sett }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user!.id).single(),
        supabase.from("user_settings").select("*").eq("user_id", user!.id).single(),
      ]);

      if (prof) {
        setProfile({
          full_name: prof.full_name ?? "",
          username: prof.username ?? "",
          email: prof.email ?? user!.email ?? "",
          bio: prof.bio ?? "",
          avatar_url: prof.avatar_url,
        });
      } else {
        setProfile((p) => ({ ...p, email: user!.email ?? "" }));
      }

      if (sett) {
        setSettings({
          dark_mode: sett.dark_mode,
          language: sett.language,
          compact_sidebar: sett.compact_sidebar,
          email_notifs: sett.email_notifs,
          push_notifs: sett.push_notifs,
          weekly_digest: sett.weekly_digest,
          course_reminders: sett.course_reminders,
          profile_public: sett.profile_public,
          show_progress: sett.show_progress,
          ai_suggestions: sett.ai_suggestions,
          ai_auto_notes: sett.ai_auto_notes,
          ai_difficulty: sett.ai_difficulty as "adaptive" | "manual",
        });
      }

      setLoading(false);
    }

    load();
  }, [user]);

  const saveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        username: profile.username || null,
        bio: profile.bio || null,
      })
      .eq("id", user.id);

    setSaving(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Profile saved.");
    }
  };

  const saveSetting = async <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    setSettings((s) => ({ ...s, [key]: value }));
    if (!user) return;
    const { error } = await supabase
      .from("user_settings")
      .update({ [key]: value })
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

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <div className="flex-1 lg:ml-56 flex flex-col bg-background">
        {/* Top bar */}
        <header className="h-14 lg:h-16 border-b border-border/50 bg-card/80 backdrop-blur-xl flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 gap-3">
          <button
            onClick={() => toggleSidebar()}
            className="lg:hidden p-2 -ml-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 max-w-md">
            <button
              onClick={openSearch}
              className="w-full h-9 lg:h-10 pl-9 lg:pl-10 pr-3 lg:pr-4 rounded-lg bg-muted text-sm text-muted-foreground text-left flex items-center gap-2 hover:bg-muted/80 transition-colors relative"
            >
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
              <span className="flex-1 truncate hidden sm:inline">Search settings...</span>
              <span className="flex-1 truncate sm:hidden">Search...</span>
              <kbd className="hidden md:inline-flex h-5 items-center gap-1 rounded border border-border bg-card px-1.5 font-mono text-[10px] font-medium text-muted-foreground">⌘K</kbd>
            </button>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <div className="hidden sm:block"><UserAvatar showName /></div>
            <div className="sm:hidden"><UserAvatar /></div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="animate-fade-in-up mb-6 lg:mb-8">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight">Settings</h1>
            <p className="mt-1 sm:mt-2 text-muted-foreground text-sm lg:text-[15px]">
              Manage your account, preferences, and AI learning experience.
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] lg:grid-cols-[240px_1fr] gap-4 lg:gap-8 animate-fade-in-up" style={{ animationDelay: "80ms" }}>
              {/* Tabs sidebar */}
              <div>
                <div className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar pb-2 md:pb-0">
                  {tabs.map((tab) => {
                    const Icon = tabIcons[tab];
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-3 rounded-xl text-xs md:text-sm font-medium transition-all whitespace-nowrap md:w-full ${
                          activeTab === tab
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden md:block pt-4 mt-4 border-t border-border space-y-1">
                  <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-all">
                    <Download className="w-4 h-4" />
                    Export Data
                  </button>
                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="bg-card rounded-2xl border border-border p-4 sm:p-6 lg:p-8">
                {activeTab === "Profile" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-1">Profile</h2>
                      <p className="text-sm text-muted-foreground">Your personal information and account details.</p>
                    </div>

                    {/* Avatar */}
                    <div className="flex items-center gap-5">
                      {profile.avatar_url ? (
                        <img src={profile.avatar_url} alt="" className="w-20 h-20 rounded-full object-cover" />
                      ) : (
                        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-2xl font-bold text-primary">{initials}</span>
                        </div>
                      )}
                      <div>
                        <button className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
                          Upload Photo
                        </button>
                        <p className="text-xs text-muted-foreground mt-1.5">JPG, PNG or GIF. Max 2MB.</p>
                      </div>
                    </div>

                    {/* Form fields */}
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Full Name</label>
                        <input
                          type="text"
                          value={profile.full_name}
                          onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                          className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Username</label>
                        <input
                          type="text"
                          value={profile.username}
                          onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))}
                          className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Email Address</label>
                        <input
                          type="email"
                          value={profile.email}
                          disabled
                          className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm text-muted-foreground cursor-not-allowed"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-sm font-medium text-foreground mb-1.5 block">Bio</label>
                        <textarea
                          value={profile.bio}
                          onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-sm text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        onClick={saveProfile}
                        disabled={saving}
                        className="h-11 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-70 flex items-center gap-2"
                      >
                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                        Save Changes
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "Appearance" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-1">Appearance</h2>
                      <p className="text-sm text-muted-foreground">Customize the look and feel of your learning environment.</p>
                    </div>

                    <SettingRow
                      icon={settings.dark_mode ? Moon : Sun}
                      title="Dark Mode"
                      description="Switch between light and dark theme."
                    >
                      <Toggle checked={settings.dark_mode} onChange={(v) => saveSetting("dark_mode", v)} />
                    </SettingRow>

                    <SettingRow icon={Globe} title="Language" description="Choose your preferred interface language.">
                      <select
                        value={settings.language}
                        onChange={(e) => saveSetting("language", e.target.value)}
                        className="h-10 px-3 pr-8 rounded-lg bg-muted border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
                      >
                        <option value="en">English</option>
                        <option value="fr">Français</option>
                        <option value="es">Español</option>
                        <option value="ar">العربية</option>
                      </select>
                    </SettingRow>

                    <SettingRow icon={Eye} title="Compact Sidebar" description="Reduce sidebar width for more content space.">
                      <Toggle checked={settings.compact_sidebar} onChange={(v) => saveSetting("compact_sidebar", v)} />
                    </SettingRow>
                  </div>
                )}

                {activeTab === "Notifications" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-1">Notifications</h2>
                      <p className="text-sm text-muted-foreground">Decide how and when Lumina reaches out to you.</p>
                    </div>

                    <SettingRow icon={Bell} title="Email Notifications" description="Receive course updates and reminders via email.">
                      <Toggle checked={settings.email_notifs} onChange={(v) => saveSetting("email_notifs", v)} />
                    </SettingRow>

                    <SettingRow icon={Bell} title="Push Notifications" description="Get real-time alerts in your browser.">
                      <Toggle checked={settings.push_notifs} onChange={(v) => saveSetting("push_notifs", v)} />
                    </SettingRow>

                    <SettingRow icon={Bell} title="Weekly Digest" description="A summary of your learning activity sent every Monday.">
                      <Toggle checked={settings.weekly_digest} onChange={(v) => saveSetting("weekly_digest", v)} />
                    </SettingRow>

                    <SettingRow icon={Bell} title="Course Reminders" description="Nudges to continue courses you haven't visited in a while.">
                      <Toggle checked={settings.course_reminders} onChange={(v) => saveSetting("course_reminders", v)} />
                    </SettingRow>
                  </div>
                )}

                {activeTab === "Privacy" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-1">Privacy</h2>
                      <p className="text-sm text-muted-foreground">Control who sees your profile and learning activity.</p>
                    </div>

                    <SettingRow
                      icon={settings.profile_public ? Eye : EyeOff}
                      title="Public Profile"
                      description="Allow other learners to view your profile and courses."
                    >
                      <Toggle checked={settings.profile_public} onChange={(v) => saveSetting("profile_public", v)} />
                    </SettingRow>

                    <SettingRow icon={Eye} title="Show Progress" description="Display your course progress on your public profile.">
                      <Toggle checked={settings.show_progress} onChange={(v) => saveSetting("show_progress", v)} />
                    </SettingRow>

                    <div className="pt-4 border-t border-border">
                      <h3 className="text-sm font-semibold text-foreground mb-1">Danger Zone</h3>
                      <p className="text-sm text-muted-foreground mb-4">Irreversible actions on your account.</p>
                      <div className="flex gap-3">
                        <button className="h-10 px-5 rounded-xl border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Download My Data
                        </button>
                        <button className="h-10 px-5 rounded-xl border border-red-300 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors flex items-center gap-2">
                          <Trash2 className="w-4 h-4" />
                          Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "AI Preferences" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-1">AI Preferences</h2>
                      <p className="text-sm text-muted-foreground">Fine-tune how Lumina AI personalizes your learning.</p>
                    </div>

                    <SettingRow icon={Zap} title="AI Suggestions" description="Show personalized tips and recommended next steps inside courses.">
                      <Toggle checked={settings.ai_suggestions} onChange={(v) => saveSetting("ai_suggestions", v)} />
                    </SettingRow>

                    <SettingRow icon={Zap} title="Auto-Generated Notes" description="Let AI create summary notes after each lesson.">
                      <Toggle checked={settings.ai_auto_notes} onChange={(v) => saveSetting("ai_auto_notes", v)} />
                    </SettingRow>

                    <div className="flex items-start gap-4 py-4 border-t border-border">
                      <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0 mt-0.5">
                        <Zap className="w-4 h-4 text-accent-foreground" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">Difficulty Adaptation</p>
                        <p className="text-sm text-muted-foreground mt-0.5 mb-3">
                          Choose whether AI adjusts course difficulty based on your quiz scores.
                        </p>
                        <div className="flex gap-3">
                          <button
                            onClick={() => saveSetting("ai_difficulty", "adaptive")}
                            className={`h-10 px-5 rounded-xl text-sm font-medium transition-all ${
                              settings.ai_difficulty === "adaptive"
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "bg-muted text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            Adaptive
                          </button>
                          <button
                            onClick={() => saveSetting("ai_difficulty", "manual")}
                            className={`h-10 px-5 rounded-xl text-sm font-medium transition-all ${
                              settings.ai_difficulty === "manual"
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "bg-muted text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            Manual
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <Footer />
        </main>
      </div>
    </div>
  );
};

/* ── Reusable pieces ─────────────────────────────────────────────── */

function SettingRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4 py-4 border-t border-border">
      <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-accent-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        checked ? "bg-primary" : "bg-muted border border-border"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export default SettingsPage;
