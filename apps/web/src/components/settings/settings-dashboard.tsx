"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Bell,
  Lock,
  Monitor,
  Link as LinkIcon,
  Sliders,
  Camera,
  Eye,
  EyeOff,
  Check,
  Mail,
  AlertTriangle,
  Trash2,
  Calendar,
  Shield,
  ShieldCheck,
  Smartphone,
  Laptop,
  Globe,
  RefreshCw,
  Download,
  ExternalLink,
  CheckCircle2,
  Moon,
  Sun,
  Palette,
  Sparkles,
  Github,
  Linkedin,
  Code,
  Layers,
  Volume2,
  VolumeX,
  Clock,
  Database,
  FileJson,
  Zap,
  ChevronRight,
  Radio,
  Terminal,
  Key,
  X,
  Plus,
  MessageSquare,
  Layout,
  Cpu,
} from "lucide-react";

type SettingsCategory =
  | "account"
  | "notifications"
  | "privacy"
  | "appearance"
  | "connected"
  | "preferences";

export function SettingsDashboard({ sessionUser }: { sessionUser?: any }) {
  const [activeCategory, setActiveCategory] =
    useState<SettingsCategory>("account");

  // Global Save Feedback
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveChanges = () => {
    setSavedSuccess(true);
    showToast("Settings saved successfully!");
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  // ── Account Category State ────────────────────────────────────────────────
  const [fullName, setFullName] = useState(sessionUser?.name || "Arjun Mehta");
  const [email, setEmail] = useState(
    sessionUser?.email || "arjunmehta21@gmail.com"
  );
  const [role, setRole] = useState("Lead Frontend Engineer");
  const [location, setLocation] = useState("Bengaluru, Karnataka, India");
  const [bio, setBio] = useState(
    "Full-stack AI developer passionate about high-performance web apps, capability modeling, and reactive user experiences."
  );
  const [avatarChar, setAvatarChar] = useState(
    sessionUser?.name?.[0] || "A"
  );

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Password Strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: "None", color: "bg-slate-700" };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (pass.length >= 12) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-[#a-zA-Z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score: 33, label: "Weak", color: "bg-rose-500" };
    if (score <= 4)
      return { score: 66, label: "Moderate", color: "bg-amber-500" };
    return { score: 100, label: "Strong", color: "bg-emerald-500" };
  };

  const passStrength = getPasswordStrength(newPassword);

  const handleUpdatePassword = () => {
    if (!currentPassword) {
      showToast("Please enter your current password");
      return;
    }
    if (newPassword.length < 8) {
      showToast("New password must be at least 8 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast("Password updated successfully!");
  };

  // Modals
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [show2FaModal, setShow2FaModal] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // ── Notifications Category State ─────────────────────────────────────────
  const [channelEmail, setChannelEmail] = useState(true);
  const [channelPush, setChannelPush] = useState(true);
  const [channelMobile, setChannelMobile] = useState(false);
  const [channelSound, setChannelSound] = useState(true);

  const [weeklySummary, setWeeklySummary] = useState(true);
  const [competencyAlerts, setCompetencyAlerts] = useState(true);
  const [recommendations, setRecommendations] = useState(true);
  const [benchmarkAlerts, setBenchmarkAlerts] = useState(true);
  const [productUpdates, setProductUpdates] = useState(true);

  const [quietHours, setQuietHours] = useState(true);
  const [quietStart, setQuietStart] = useState("22:00");
  const [quietEnd, setQuietEnd] = useState("08:00");
  const [digestFrequency, setDigestFrequency] = useState("daily");

  const [testNotificationActive, setTestNotificationActive] = useState(false);
  const handleTriggerTestNotification = () => {
    setTestNotificationActive(true);
    setTimeout(() => setTestNotificationActive(false), 4000);
  };

  // ── Privacy & Security State ─────────────────────────────────────────────
  const [sessions, setSessions] = useState([
    {
      id: "sess-1",
      device: "MacBook Pro 16\"",
      os: "macOS Sonoma",
      browser: "Chrome 122.0",
      location: "Bengaluru, India",
      ip: "106.51.78.22",
      isCurrent: true,
      lastActive: "Active Now",
    },
    {
      id: "sess-2",
      device: "iPhone 15 Pro",
      os: "iOS 17.4",
      browser: "Safari Mobile",
      location: "Bengaluru, India",
      ip: "49.37.192.110",
      isCurrent: false,
      lastActive: "2 hours ago",
    },
    {
      id: "sess-3",
      device: "Workstation PC",
      os: "Ubuntu 22.04 LTS",
      browser: "Firefox 123.0",
      location: "Mumbai, India",
      ip: "182.74.55.9",
      isCurrent: false,
      lastActive: "3 days ago",
    },
  ]);

  const handleRevokeSession = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
    showToast("Session revoked successfully");
  };

  const handleRevokeAllOtherSessions = () => {
    setSessions(sessions.filter((s) => s.isCurrent));
    showToast("All other sessions revoked");
  };

  const [aiDataSharing, setAiDataSharing] = useState(true);
  const [benchmarkOptIn, setBenchmarkOptIn] = useState(true);
  const [searchIndexing, setSearchIndexing] = useState(false);
  const [profileVisibility, setProfileVisibility] = useState<
    "public" | "team" | "private"
  >("public");

  // ── Appearance Category State ─────────────────────────────────────────────
  const [themeMode, setThemeMode] = useState<
    "cosmic" | "oled" | "cyber" | "system"
  >("cosmic");
  const [accentColor, setAccentColor] = useState<
    "violet" | "emerald" | "cyan" | "amber" | "rose"
  >("violet");
  const [fontSize, setFontSize] = useState<"compact" | "normal" | "large">(
    "normal"
  );
  const [enableAnimations, setEnableAnimations] = useState(true);
  const [glassmorphism, setGlassmorphism] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  // ── Connected Accounts State ──────────────────────────────────────────────
  const [connectedApps, setConnectedApps] = useState({
    github: { connected: true, username: "arjunmehta", synced: "10 mins ago" },
    gitlab: { connected: true, username: "arjun_dev", synced: "2 hours ago" },
    linkedin: { connected: true, username: "arjun-mehta", synced: "1 day ago" },
    google: {
      connected: true,
      username: "arjunmehta21@gmail.com",
      synced: "Just now",
    },
    figma: { connected: true, username: "@arjun_ux", synced: "Yesterday" },
    jira: { connected: false, username: "", synced: "Never" },
    slack: { connected: false, username: "", synced: "Never" },
  });

  const toggleConnection = (key: keyof typeof connectedApps) => {
    setConnectedApps((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        connected: !prev[key].connected,
        synced: !prev[key].connected ? "Just now" : "Never",
      },
    }));
    showToast(
      `${key.toUpperCase()} ${
        !connectedApps[key].connected ? "connected" : "disconnected"
      }`
    );
  };

  const [webhookUrl, setWebhookUrl] = useState(
    "https://api.higgs.ai/v1/webhooks/whk_live_9832749"
  );

  // ── Preferences State ─────────────────────────────────────────────────────
  const [defaultLandingPage, setDefaultLandingPage] = useState("/dashboard");
  const [timezone, setTimezone] = useState("Asia/Kolkata (IST UTC+5:30)");
  const [language, setLanguage] = useState("en-US");
  const [dateFormat, setDateFormat] = useState("MMM DD, YYYY");
  const [aiEngine, setAiEngine] = useState("higgs-v3-alpha");
  const [proactiveCoach, setProactiveCoach] = useState(true);
  const [parsingSensitivity, setParsingSensitivity] = useState("balanced");
  const [audioCues, setAudioCues] = useState(true);

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-slate-100 relative">
      {/* ── Top Header Controls Bar ────────────────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-violet-400 mb-1">
            <span>Settings</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="capitalize text-slate-300">
              {activeCategory.replace("-", " ")}
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white">
            Settings &amp; Preferences
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your account details, notification signals, security protocols, and appearance.
          </p>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <button
            onClick={handleSaveChanges}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all active:scale-95 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{savedSuccess ? "Saved Successfully!" : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* Floating Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#0e142a] border border-violet-500/50 text-white text-xs font-medium shadow-[0_10px_30px_rgba(139,92,246,0.4)] animate-bounce-short">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Live Test Notification Simulator Popup */}
      {testNotificationActive && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-[#0b1022] border border-indigo-500/50 text-white max-w-sm shadow-[0_10px_30px_rgba(99,102,241,0.4)] space-y-2 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold text-violet-400">
              <Sparkles className="w-4 h-4" />
              HIGGS AI Notification Test
            </span>
            <span className="text-[10px] text-slate-500">Just now</span>
          </div>
          <p className="text-xs text-slate-300">
            Your capability score in <strong>System Architecture</strong> increased by +4% following your latest code commit.
          </p>
        </div>
      )}

      {/* ── Main Content Grid (2 Columns) ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sub-Navigation Menu (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          {[
            {
              id: "account",
              title: "Account",
              desc: "Profile info, avatar & security credentials",
              icon: User,
            },
            {
              id: "notifications",
              title: "Notifications",
              desc: "Email alerts, push & quiet hours",
              icon: Bell,
            },
            {
              id: "privacy",
              title: "Privacy & Security",
              desc: "2FA, active sessions & data privacy",
              icon: Lock,
            },
            {
              id: "appearance",
              title: "Appearance",
              desc: "Dark mode themes & accent palette",
              icon: Monitor,
            },
            {
              id: "connected",
              title: "Connected Accounts",
              desc: "GitHub, LinkedIn & dev integrations",
              icon: LinkIcon,
            },
            {
              id: "preferences",
              title: "Preferences",
              desc: "Timezone, AI engine & default views",
              icon: Sliders,
            },
          ].map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as SettingsCategory)}
                className={`w-full p-4 rounded-2xl flex items-start gap-3.5 text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#0e142a] border border-indigo-500/50 text-white shadow-[0_0_20px_rgba(99,102,241,0.2)]"
                    : "bg-[#0b1022]/70 border border-[#1b2345]/60 text-slate-400 hover:text-white hover:bg-[#0e142a]/60"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${
                    isActive
                      ? "bg-violet-600/30 text-violet-300 border border-violet-500/50 shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                      : "bg-slate-800/80 text-slate-400 border border-slate-700/50"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="space-y-0.5">
                  <div
                    className={`text-xs font-extrabold ${
                      isActive ? "text-white" : "text-slate-200"
                    }`}
                  >
                    {cat.title}
                  </div>
                  <div className="text-[11px] text-slate-400">{cat.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Form Settings Content Area (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* CATEGORY 1: ACCOUNT */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          {activeCategory === "account" && (
            <div className="space-y-6 animate-fade-in">
              {/* Card 1: Profile Information */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-6">
                <div className="flex items-center justify-between border-b border-[#1b2345] pb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <User className="w-4 h-4 text-violet-400" />
                      <span>Profile Information</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Update your identity, display name, and professional summary.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3" /> Profile Active
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-6">
                  {/* Avatar Uploader */}
                  <div className="relative group cursor-pointer flex-shrink-0">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 via-violet-600 to-purple-600 flex items-center justify-center text-white text-3xl font-black shadow-[0_0_25px_rgba(139,92,246,0.35)] overflow-hidden">
                      {avatarChar}
                    </div>
                    <button
                      onClick={() => {
                        const newChar = prompt("Enter single initial for avatar:", avatarChar);
                        if (newChar) setAvatarChar(newChar[0].toUpperCase());
                      }}
                      className="absolute bottom-0 right-0 p-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white border-2 border-[#0b1022] shadow-md group-hover:scale-110 transition-transform cursor-pointer"
                      title="Change Avatar Initial"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Form Input Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full text-xs">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500/50"
                      />
                    </div>

                    {/* Role Selector */}
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Primary Target Role
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                      >
                        <option value="Lead Frontend Engineer">Lead Frontend Engineer</option>
                        <option value="Senior Full-Stack Engineer">Senior Full-Stack Engineer</option>
                        <option value="AI / ML Systems Architect">AI / ML Systems Architect</option>
                        <option value="Product Engineering Manager">Product Engineering Manager</option>
                        <option value="Student / Junior Developer">Student / Junior Developer</option>
                      </select>
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500/50"
                      />
                    </div>

                    {/* Member Since */}
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Member Since
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                        </div>
                        <input
                          type="text"
                          value="Jan 15, 2024"
                          disabled
                          className="w-full pl-9 pr-3.5 py-2.5 bg-[#080c1b] border border-[#1b2345] rounded-xl text-slate-400 cursor-not-allowed opacity-80 font-mono text-[11px]"
                        />
                      </div>
                    </div>

                    {/* Location */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Location / Region
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500/50"
                      />
                    </div>

                    {/* Bio / Summary */}
                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Bio / Professional Summary
                      </label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none focus:border-indigo-500/50 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: Change Password */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="flex items-center justify-between border-b border-[#1b2345] pb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-indigo-400" />
                      <span>Change Password &amp; Authentication</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Ensure your account is using a strong, unique password.
                    </p>
                  </div>

                  <button
                    onClick={handleUpdatePassword}
                    className="px-4 py-2 rounded-xl bg-violet-600/30 text-violet-300 border border-violet-500/40 hover:bg-violet-600/50 text-xs font-bold transition-all cursor-pointer"
                  >
                    Update Password
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {/* Current Password */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-3.5 pr-9 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full pl-3.5 pr-9 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
                      >
                        {showNewPassword ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Password Strength Indicator */}
                    {newPassword && (
                      <div className="space-y-1 pt-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span>Strength:</span>
                          <span className="font-semibold">{passStrength.label}</span>
                        </div>
                        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${passStrength.color} transition-all duration-300`}
                            style={{ width: `${passStrength.score}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm New Password */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm new password"
                        className="w-full pl-3.5 pr-9 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Danger Zone */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-rose-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-rose-400 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Danger Zone</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Irreversible and destructive account operations.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowResetModal(true)}
                      className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs font-semibold transition-all cursor-pointer"
                    >
                      Reset Genome Data
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 hover:bg-rose-500/25 text-xs font-bold transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Account</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* CATEGORY 2: NOTIFICATIONS */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          {activeCategory === "notifications" && (
            <div className="space-y-6 animate-fade-in">
              {/* Delivery Channels Matrix Card */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="flex items-center justify-between border-b border-[#1b2345] pb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <Bell className="w-4 h-4 text-violet-400" />
                      <span>Notification Delivery Channels</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Configure how and where HIGGS delivers real-time notifications.
                    </p>
                  </div>

                  <button
                    onClick={handleTriggerTestNotification}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Send Test Alert</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Channel 1: Email */}
                  <div className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-violet-600/20 text-violet-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">Email Digest</div>
                        <div className="text-[11px] text-slate-400">
                          Daily &amp; weekly activity emails
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setChannelEmail(!channelEmail)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        channelEmail ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          channelEmail ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Channel 2: Desktop Push */}
                  <div className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-600/20 text-indigo-400">
                        <Laptop className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">Desktop Push</div>
                        <div className="text-[11px] text-slate-400">
                          Browser desktop notifications
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setChannelPush(!channelPush)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        channelPush ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          channelPush ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Channel 3: Mobile Push */}
                  <div className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-emerald-600/20 text-emerald-400">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">Mobile Push</div>
                        <div className="text-[11px] text-slate-400">
                          HIGGS Mobile App alerts
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setChannelMobile(!channelMobile)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        channelMobile ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          channelMobile ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Channel 4: Sound Cues */}
                  <div className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-amber-600/20 text-amber-400">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">Audio Cues</div>
                        <div className="text-[11px] text-slate-400">
                          In-app subtle sound effects
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => setChannelSound(!channelSound)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        channelSound ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          channelSound ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Notification Triggers & Signals */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
                <h3 className="text-sm font-extrabold text-slate-200">
                  Notification Signal Preferences
                </h3>

                <div className="space-y-3 text-xs">
                  {[
                    {
                      title: "Competency Level Up Alerts",
                      desc: "Notify when your score in a competency axis advances.",
                      state: competencyAlerts,
                      setter: setCompetencyAlerts,
                    },
                    {
                      title: "AI Personal Recommendations",
                      desc: "Notify when HIGGS AI identifies a high-value skill gap.",
                      state: recommendations,
                      setter: setRecommendations,
                    },
                    {
                      title: "Benchmark Ranking Updates",
                      desc: "Alert when your candidate ranking in target roles changes.",
                      state: benchmarkAlerts,
                      setter: setBenchmarkAlerts,
                    },
                    {
                      title: "Weekly Intelligence Summary",
                      desc: "A curated weekly digest of evidence ingestions and growth.",
                      state: weeklySummary,
                      setter: setWeeklySummary,
                    },
                    {
                      title: "Product Feature Updates",
                      desc: "New model releases, tool integrations, and feature announcements.",
                      state: productUpdates,
                      setter: setProductUpdates,
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648]"
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-200">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.desc}
                        </div>
                      </div>
                      <button
                        onClick={() => item.setter(!item.state)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                          item.state ? "bg-violet-600" : "bg-slate-700"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            item.state ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quiet Hours & Schedule Card */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-violet-400" />
                      <span>Quiet Hours &amp; Do Not Disturb</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Mute push and email notifications during designated rest hours.
                    </p>
                  </div>
                  <button
                    onClick={() => setQuietHours(!quietHours)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                      quietHours ? "bg-violet-600" : "bg-slate-700"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        quietHours ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {quietHours && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Quiet Hours Start
                      </label>
                      <input
                        type="time"
                        value={quietStart}
                        onChange={(e) => setQuietStart(e.target.value)}
                        className="w-full px-3.5 py-2 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-300">
                        Quiet Hours End
                      </label>
                      <input
                        type="time"
                        value={quietEnd}
                        onChange={(e) => setQuietEnd(e.target.value)}
                        className="w-full px-3.5 py-2 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* CATEGORY 3: PRIVACY & SECURITY */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          {activeCategory === "privacy" && (
            <div className="space-y-6 animate-fade-in">
              {/* 2FA Card */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="flex items-center justify-between border-b border-[#1b2345] pb-4">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Two-Factor Authentication (2FA)</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      Protect your account with Time-based One-Time Passwords (TOTP).
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${
                      twoFactorEnabled
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                        : "bg-slate-800 text-slate-400 border-slate-700"
                    }`}
                  >
                    <Shield className="w-3 h-3" />
                    {twoFactorEnabled ? "2FA Enabled" : "2FA Disabled"}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs bg-[#0e142a] p-4 rounded-xl border border-[#1e2648]">
                  <div className="space-y-1">
                    <div className="font-bold text-slate-200">
                      Authenticator App Integration
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Google Authenticator, 1Password, or Authy app configured.
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShow2FaModal(true)}
                      className="px-3.5 py-2 rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/40 hover:bg-violet-600/30 font-semibold cursor-pointer"
                    >
                      Manage 2FA
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Login Sessions */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="flex items-center justify-between border-b border-[#1b2345] pb-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                      <Key className="w-4 h-4 text-violet-400" />
                      <span>Active Sessions &amp; Device Logins</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Devices currently logged into your HIGGS AI account.
                    </p>
                  </div>

                  {sessions.length > 1 && (
                    <button
                      onClick={handleRevokeAllOtherSessions}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 text-xs font-semibold transition-all cursor-pointer"
                    >
                      Revoke Other Sessions
                    </button>
                  )}
                </div>

                <div className="space-y-3 text-xs">
                  {sessions.map((sess) => (
                    <div
                      key={sess.id}
                      className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-800 text-violet-400">
                          {sess.device.includes("iPhone") ? (
                            <Smartphone className="w-4 h-4" />
                          ) : (
                            <Laptop className="w-4 h-4" />
                          )}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 font-bold text-slate-200">
                            <span>{sess.device}</span>
                            {sess.isCurrent && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30">
                                Current Device
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-3">
                            <span>
                              {sess.os} • {sess.browser}
                            </span>
                            <span>•</span>
                            <span className="font-mono text-slate-500">
                              {sess.ip}
                            </span>
                            <span>•</span>
                            <span>{sess.location}</span>
                          </div>
                        </div>
                      </div>

                      {!sess.isCurrent && (
                        <button
                          onClick={() => handleRevokeSession(sess.id)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-400 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Privacy & Sharing */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <h3 className="text-sm font-extrabold text-slate-200">
                  Data Privacy &amp; AI Telemetry Controls
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-200">
                        HIGGS AI Model Training
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Allow anonymized evidence metrics to refine model scoring accuracy.
                      </div>
                    </div>
                    <button
                      onClick={() => setAiDataSharing(!aiDataSharing)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        aiDataSharing ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          aiDataSharing ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648]">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-200">
                        Benchmark Candidate Indexing
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Include your genome metrics in industry role benchmarks.
                      </div>
                    </div>
                    <button
                      onClick={() => setBenchmarkOptIn(!benchmarkOptIn)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        benchmarkOptIn ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          benchmarkOptIn ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Export Data */}
                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={() => showToast("Genome Data Archive requested (JSON)")}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-violet-400" />
                    <span>Download Genome Data (JSON)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* CATEGORY 4: APPEARANCE */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          {activeCategory === "appearance" && (
            <div className="space-y-6 animate-fade-in">
              {/* Theme Mode Cards */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="space-y-0.5 border-b border-[#1b2345] pb-4">
                  <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                    <Palette className="w-4 h-4 text-violet-400" />
                    <span>Color Theme &amp; Visual Style</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Choose your preferred dashboard aesthetic and dark mode experience.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    {
                      id: "cosmic",
                      title: "Deep Cosmic",
                      desc: "Default Dark",
                      previewBg: "bg-gradient-to-br from-[#0b1022] to-[#121936]",
                      border: "border-indigo-500/50",
                    },
                    {
                      id: "oled",
                      title: "Midnight OLED",
                      desc: "Pure Black",
                      previewBg: "bg-black",
                      border: "border-slate-800",
                    },
                    {
                      id: "cyber",
                      title: "Cyber Neon",
                      desc: "Cyan & Emerald",
                      previewBg: "bg-gradient-to-br from-[#07131e] to-[#0a232e]",
                      border: "border-cyan-500/40",
                    },
                    {
                      id: "system",
                      title: "System Sync",
                      desc: "Auto Match OS",
                      previewBg: "bg-[#111827]",
                      border: "border-slate-700",
                    },
                  ].map((t) => {
                    const isSel = themeMode === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setThemeMode(t.id as any);
                          showToast(`Theme changed to ${t.title}`);
                        }}
                        className={`p-3.5 rounded-2xl border text-left space-y-2 transition-all cursor-pointer relative overflow-hidden ${
                          isSel
                            ? "border-violet-500 ring-2 ring-violet-500/30 bg-[#0e142a]"
                            : "border-[#1b2345] hover:border-slate-700 bg-[#0e142a]/60"
                        }`}
                      >
                        <div
                          className={`w-full h-16 rounded-xl ${t.previewBg} border border-white/10 flex items-center justify-center relative`}
                        >
                          {isSel && (
                            <div className="p-1 rounded-full bg-violet-600 text-white shadow-md">
                              <Check className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-100">
                            {t.title}
                          </div>
                          <div className="text-[10px] text-slate-400">{t.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color Palette */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4">
                <h3 className="text-sm font-extrabold text-slate-200">
                  Accent Color Swatch
                </h3>

                <div className="flex items-center gap-4 flex-wrap">
                  {[
                    { id: "violet", name: "Violet", class: "bg-violet-600" },
                    { id: "emerald", name: "Emerald", class: "bg-emerald-500" },
                    { id: "cyan", name: "Cyan", class: "bg-cyan-500" },
                    { id: "amber", name: "Amber", class: "bg-amber-500" },
                    { id: "rose", name: "Rose", class: "bg-rose-500" },
                  ].map((color) => (
                    <button
                      key={color.id}
                      onClick={() => {
                        setAccentColor(color.id as any);
                        showToast(`Accent color set to ${color.name}`);
                      }}
                      className={`w-10 h-10 rounded-xl ${color.class} flex items-center justify-center text-white transition-transform cursor-pointer ${
                        accentColor === color.id
                          ? "scale-110 ring-4 ring-white/20 shadow-lg"
                          : "opacity-75 hover:opacity-100"
                      }`}
                    >
                      {accentColor === color.id && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Display & Typography Preferences */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4 text-xs">
                <h3 className="text-sm font-extrabold text-slate-200">
                  Display &amp; Layout Customization
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Font Size */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Font Density / Size
                    </label>
                    <select
                      value={fontSize}
                      onChange={(e) => setFontSize(e.target.value as any)}
                      className="w-full px-3.5 py-2 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none cursor-pointer"
                    >
                      <option value="compact">Compact (11px base)</option>
                      <option value="normal">Normal Standard (13px base)</option>
                      <option value="large">Large Accessibility (15px base)</option>
                    </select>
                  </div>

                  {/* UI Animations */}
                  <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-200">
                        Smooth Animations
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Enable transitions &amp; micro-animations
                      </div>
                    </div>
                    <button
                      onClick={() => setEnableAnimations(!enableAnimations)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        enableAnimations ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          enableAnimations ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* CATEGORY 5: CONNECTED ACCOUNTS */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          {activeCategory === "connected" && (
            <div className="space-y-6 animate-fade-in">
              {/* Integrations Card */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="space-y-0.5 border-b border-[#1b2345] pb-4">
                  <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                    <LinkIcon className="w-4 h-4 text-violet-400" />
                    <span>Connected Platforms &amp; Integrations</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Connect external accounts to automatically ingest code commits, certificates, and evidence.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  {[
                    {
                      key: "github",
                      name: "GitHub",
                      desc: "Repository commits, PR reviews & code evidence",
                      icon: Github,
                      color: "text-white",
                    },
                    {
                      key: "linkedin",
                      name: "LinkedIn",
                      desc: "Verified credentials, certifications & job history",
                      icon: Linkedin,
                      color: "text-blue-400",
                    },
                    {
                      key: "gitlab",
                      name: "GitLab",
                      desc: "CI/CD pipelines & merge request evidence",
                      icon: Code,
                      color: "text-orange-400",
                    },
                    {
                      key: "google",
                      name: "Google Workspace",
                      desc: "SSO login & Google Drive evidence docs",
                      icon: Globe,
                      color: "text-red-400",
                    },
                    {
                      key: "figma",
                      name: "Figma",
                      desc: "Design system components & UI prototypes",
                      icon: Layers,
                      color: "text-purple-400",
                    },
                    {
                      key: "slack",
                      name: "Slack",
                      desc: "Real-time AI notifications & channel summaries",
                      icon: MessageSquare,
                      color: "text-emerald-400",
                    },
                  ].map((platform) => {
                    const info =
                      connectedApps[platform.key as keyof typeof connectedApps];
                    const Icon = platform.icon;

                    return (
                      <div
                        key={platform.key}
                        className="p-4 rounded-xl bg-[#0e142a] border border-[#1e2648] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700/60">
                            <Icon className={`w-5 h-5 ${platform.color}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 font-bold text-slate-200">
                              <span>{platform.name}</span>
                              {info.connected && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30">
                                  Connected
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {platform.desc}
                            </div>
                            {info.connected && (
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                                Synced: {info.synced} • Account: {info.username}
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            toggleConnection(
                              platform.key as keyof typeof connectedApps
                            )
                          }
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            info.connected
                              ? "bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-slate-700"
                              : "bg-violet-600 hover:bg-violet-500 text-white shadow-md"
                          }`}
                        >
                          {info.connected ? "Disconnect" : "Connect Platform"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Webhook Configuration */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4 text-xs">
                <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-violet-400" />
                  <span>Custom Ingestion Webhook Endpoint</span>
                </h3>

                <div className="space-y-2">
                  <label className="font-semibold text-slate-300">
                    Webhook Receiver Endpoint URL
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className="flex-1 px-3.5 py-2 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 font-mono text-[11px] focus:outline-none"
                    />
                    <button
                      onClick={() => showToast("Test Webhook Payload Delivered (HTTP 200 OK)")}
                      className="px-3.5 py-2 rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/40 hover:bg-violet-600/30 font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Test Payload
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════════════ */}
          {/* CATEGORY 6: PREFERENCES */}
          {/* ══════════════════════════════════════════════════════════════════ */}
          {activeCategory === "preferences" && (
            <div className="space-y-6 animate-fade-in">
              {/* Regional & Timezone Preferences */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-5">
                <div className="space-y-0.5 border-b border-[#1b2345] pb-4">
                  <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-indigo-400" />
                    <span>Regional &amp; Localization Preferences</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Configure default landing pages, timezones, and language settings.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  {/* Default Landing Page */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Default Landing Page
                    </label>
                    <select
                      value={defaultLandingPage}
                      onChange={(e) => setDefaultLandingPage(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none cursor-pointer"
                    >
                      <option value="/dashboard">Intelligence Dashboard</option>
                      <option value="/genome">Capability Genome</option>
                      <option value="/evidence">Evidence Center</option>
                      <option value="/benchmark">Benchmark Compare</option>
                      <option value="/recommendations">AI Recommendations</option>
                    </select>
                  </div>

                  {/* Timezone */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Primary Timezone
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none cursor-pointer"
                    >
                      <option value="Asia/Kolkata (IST UTC+5:30)">
                        Asia/Kolkata (IST UTC+5:30)
                      </option>
                      <option value="America/New_York (EST UTC-5:00)">
                        America/New_York (EST UTC-5:00)
                      </option>
                      <option value="Europe/London (GMT UTC+0:00)">
                        Europe/London (GMT UTC+0:00)
                      </option>
                      <option value="Asia/Tokyo (JST UTC+9:00)">
                        Asia/Tokyo (JST UTC+9:00)
                      </option>
                    </select>
                  </div>

                  {/* Language */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Interface Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none cursor-pointer"
                    >
                      <option value="en-US">English (United States)</option>
                      <option value="en-GB">English (United Kingdom)</option>
                      <option value="hi-IN">Hindi (हिंदी)</option>
                      <option value="es-ES">Spanish (Español)</option>
                      <option value="fr-FR">French (Français)</option>
                    </select>
                  </div>

                  {/* Date Format */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Date Format
                    </label>
                    <select
                      value={dateFormat}
                      onChange={(e) => setDateFormat(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none cursor-pointer"
                    >
                      <option value="MMM DD, YYYY">MMM DD, YYYY (e.g. Jan 15, 2024)</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 15/01/2024)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2024-01-15)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* AI Engine & Intelligence Preferences */}
              <div className="p-6 rounded-2xl bg-[#0b1022] border border-[#1b2345] space-y-4 text-xs">
                <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-violet-400" />
                  <span>AI Engine &amp; Autopilot Settings</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* AI Model Selector */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-300">
                      Default AI Scoring Engine
                    </label>
                    <select
                      value={aiEngine}
                      onChange={(e) => setAiEngine(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#0e142a] border border-[#1e2648] rounded-xl text-slate-100 focus:outline-none cursor-pointer"
                    >
                      <option value="higgs-v3-alpha">HIGGS-v3 Alpha (High Precision)</option>
                      <option value="claude-3-5">Claude 3.5 Sonnet (Reasoning)</option>
                      <option value="gpt-4o">GPT-4o (Fast Multimodal)</option>
                    </select>
                  </div>

                  {/* Proactive AI Coach */}
                  <div className="p-3.5 rounded-xl bg-[#0e142a] border border-[#1e2648] flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-200">
                        Proactive AI Coach Hints
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Show interactive growth suggestions
                      </div>
                    </div>
                    <button
                      onClick={() => setProactiveCoach(!proactiveCoach)}
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors relative cursor-pointer ${
                        proactiveCoach ? "bg-violet-600" : "bg-slate-700"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          proactiveCoach ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── MODALS ───────────────────────────────────────────────────────── */}
      {/* 2FA Setup Modal */}
      {show2FaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#0b1022] border border-[#1b2345] space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1b2345] pb-3">
              <h3 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Configure Two-Factor Auth</span>
              </h3>
              <button
                onClick={() => setShow2FaModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300 text-center">
              <p>Scan this QR code with your Authenticator app (Google Authenticator, Authy, 1Password):</p>

              <div className="w-36 h-36 mx-auto bg-white p-2 rounded-2xl shadow-lg flex items-center justify-center">
                {/* QR Code graphic simulator */}
                <div className="w-full h-full border-4 border-slate-900 bg-slate-900 flex flex-col items-center justify-center gap-1">
                  <div className="w-6 h-6 bg-white rounded-sm" />
                  <span className="text-[8px] font-mono text-white">HIGGS-TOTP</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#0e142a] border border-[#1e2648] font-mono text-[11px] text-violet-300 select-all">
                HX92-K829-PL01-992A
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShow2FaModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setTwoFactorEnabled(true);
                  setShow2FaModal(false);
                  showToast("2FA successfully verified & enabled!");
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold cursor-pointer"
              >
                Verify &amp; Enable
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Genome Data Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#0b1022] border border-amber-500/40 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-sm font-extrabold">Reset Genome Data?</h3>
            </div>
            <p className="text-xs text-slate-300">
              This action will reset your calculated competency radar scores and re-index your evidence logs. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowResetModal(false);
                  showToast("Capability Genome re-indexing triggered");
                }}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-3xl bg-[#0b1022] border border-rose-500/40 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="text-sm font-extrabold">Delete Account Permanently?</h3>
            </div>
            <p className="text-xs text-slate-300">
              Are you sure you want to delete your HIGGS AI account? All evidence records, capability scores, and reports will be permanently deleted.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  showToast("Account deletion request initiated");
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Page Footer ───────────────────────────────────────────────────── */}
      <footer className="pt-8 border-t border-[#1b2345] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>© 2024 Higgs.Ai. All rights reserved.</div>
        <div className="flex items-center gap-4">
          <Link
            href="/privacy"
            className="hover:text-slate-300 transition-colors"
          >
            Privacy Policy
          </Link>
          <span>•</span>
          <Link
            href="/terms"
            className="hover:text-slate-300 transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
}
