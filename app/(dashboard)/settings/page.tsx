"use client";
import { useState } from "react";
import {
  Crown, CheckCircle, CreditCard, User, Bell, Palette,
  Shield, LogOut, ChevronRight, Zap, Users, ArrowRight,
  BookOpen, Trash2, Download,
} from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    features: ["1 project", "10 smart requests/month", "Basic citations"],
    current: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19",
    period: "/month",
    features: ["Unlimited projects", "Unlimited smart requests", "Full citation engine", "Data analysis", "Abstract generator"],
    current: false,
    popular: true,
  },
  {
    id: "team",
    name: "Team",
    price: "$49",
    period: "/month",
    features: ["Everything in Pro", "10 team members", "Shared workspace", "Admin dashboard"],
    current: false,
  },
];

type TabId = "account" | "subscription" | "notifications" | "appearance";

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "account", label: "Account", icon: User },
  { id: "subscription", label: "Subscription", icon: Crown },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("account");
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("Jane Doe");
  const [email, setEmail] = useState("jane@university.edu");
  const [institution, setInstitution] = useState("University of Ghana");
  const [defaultStyle, setDefaultStyle] = useState("APA 7th");

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-8">Settings</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Tab list */}
        <div className="md:w-48 shrink-0">
          <nav className="space-y-0.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all ${
                  activeTab === tab.id
                    ? "bg-brand-600/20 text-brand-300 border border-brand-500/20"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-white/5"
                }`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "text-brand-400" : "text-zinc-600"}`} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab content */}
        <div className="flex-1 min-w-0 space-y-5">
          {/* Account */}
          {activeTab === "account" && (
            <>
              <div className="glass rounded-2xl p-6">
                <h2 className="text-base font-semibold text-white mb-5">Profile Information</h2>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white text-2xl font-bold shrink-0">
                    J
                  </div>
                  <div>
                    <button className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors">
                      Change photo
                    </button>
                    <p className="text-xs text-zinc-600 mt-0.5">JPG, PNG or GIF · Max 2MB</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Full Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-4 text-sm text-zinc-200 focus:outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-4 text-sm text-zinc-200 focus:outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Institution / University</label>
                    <input
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-4 text-sm text-zinc-200 focus:outline-none focus:border-brand-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">Default Citation Style</label>
                    <select
                      value={defaultStyle}
                      onChange={(e) => setDefaultStyle(e.target.value)}
                      className="w-full bg-surface-900 border border-white/8 rounded-xl py-2.5 px-4 text-sm text-zinc-300 focus:outline-none focus:border-brand-500 transition-all"
                    >
                      {["APA 7th", "MLA 9th", "IEEE", "Chicago", "Harvard"].map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-all"
                  >
                    {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Save Changes"}
                  </button>
                </div>
              </div>

              <div className="glass rounded-2xl p-6">
                <h2 className="text-base font-semibold text-white mb-4">Security</h2>
                <div className="space-y-3">
                  <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/5 transition-all group">
                    <div className="flex items-center gap-3">
                      <Shield className="w-4 h-4 text-zinc-500" />
                      <span className="text-sm text-zinc-300">Change Password</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-400" />
                  </button>
                  <button className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-white/5 transition-all group">
                    <div className="flex items-center gap-3">
                      <Zap className="w-4 h-4 text-zinc-500" />
                      <span className="text-sm text-zinc-300">Two-Factor Authentication</span>
                    </div>
                    <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full">Off</span>
                  </button>
                </div>
              </div>

              <div className="glass rounded-2xl p-6 border border-red-500/10">
                <h2 className="text-base font-semibold text-red-400 mb-4">Danger Zone</h2>
                <div className="space-y-3">
                  <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 transition-all text-left">
                    <Download className="w-4 h-4 text-zinc-500" />
                    <div>
                      <div className="text-sm text-zinc-300">Export All Data</div>
                      <div className="text-xs text-zinc-600">Download all your projects and documents</div>
                    </div>
                  </button>
                  <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 transition-all text-left">
                    <Trash2 className="w-4 h-4 text-red-500" />
                    <div>
                      <div className="text-sm text-red-400">Delete Account</div>
                      <div className="text-xs text-zinc-600">Permanently remove your account and all data</div>
                    </div>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Subscription */}
          {activeTab === "subscription" && (
            <>
              {/* Current plan */}
              <div className="glass rounded-2xl p-6 border border-zinc-700/30">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Crown className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-semibold text-white">Current Plan: Free</span>
                    </div>
                    <p className="text-xs text-zinc-500">Renews automatically · No credit card on file</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-zinc-800 text-xs text-zinc-400 font-medium">Active</span>
                </div>
                <div className="bg-surface-900 rounded-xl p-4">
                  <div className="flex justify-between text-xs text-zinc-500 mb-2">
                    <span>Smart requests used this month</span>
                    <span>3 / 10</span>
                  </div>
                  <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                    <div className="h-full w-[30%] bg-gradient-to-r from-brand-500 to-accent-500 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Plan cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`rounded-2xl p-5 relative ${
                      plan.popular
                        ? "bg-gradient-to-b from-brand-600/25 to-brand-900/15 border border-brand-500/35"
                        : "glass"
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        POPULAR
                      </div>
                    )}
                    {plan.current && (
                      <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-zinc-700 text-zinc-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        CURRENT
                      </div>
                    )}
                    <div className="text-sm font-semibold text-white mb-1">{plan.name}</div>
                    <div className="flex items-baseline gap-0.5 mb-4">
                      <span className="text-2xl font-bold text-white">{plan.price}</span>
                      <span className="text-xs text-zinc-500">{plan.period}</span>
                    </div>
                    <ul className="space-y-1.5 mb-5">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-1.5 text-xs text-zinc-400">
                          <CheckCircle className="w-3 h-3 text-brand-400 mt-0.5 shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {plan.current ? (
                      <div className="text-center text-xs text-zinc-600 py-2.5">Current plan</div>
                    ) : (
                      <button className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${plan.popular ? "bg-brand-600 hover:bg-brand-500 text-white" : "glass text-zinc-300 hover:text-white hover:bg-white/8"}`}>
                        <span className="flex items-center justify-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5" /> Upgrade
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Billing History</h3>
                <div className="text-center py-6 text-zinc-600 text-sm">No billing history — you&apos;re on the free plan.</div>
              </div>
            </>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div className="glass rounded-2xl p-6">
              <h2 className="text-base font-semibold text-white mb-5">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { label: "Generation complete", desc: "Get notified when the system finishes writing a section", on: true },
                  { label: "Weekly research summary", desc: "A summary of your progress every Monday", on: true },
                  { label: "Citation suggestions", desc: "Smart citation recommendations for your topic", on: false },
                  { label: "Subscription reminders", desc: "Billing and plan renewal notifications", on: true },
                  { label: "Product updates", desc: "New features and improvements to Thesis", on: false },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                    <div>
                      <div className="text-sm text-zinc-200">{item.label}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">{item.desc}</div>
                    </div>
                    <button
                      className={`relative w-10 h-5.5 rounded-full transition-all ${item.on ? "bg-brand-600" : "bg-zinc-700"}`}
                      style={{ height: "22px" }}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${item.on ? "left-5.5" : "left-0.5"}`} style={{ left: item.on ? "calc(100% - 18px)" : "2px" }} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Appearance */}
          {activeTab === "appearance" && (
            <div className="glass rounded-2xl p-6">
              <h2 className="text-base font-semibold text-white mb-5">Appearance</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-3">Theme</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "dark", label: "Dark", active: true },
                      { id: "light", label: "Light", active: false },
                      { id: "system", label: "System", active: false },
                    ].map((t) => (
                      <button
                        key={t.id}
                        className={`py-3 rounded-xl border text-xs font-medium transition-all ${t.active ? "border-brand-500 bg-brand-600/15 text-brand-300" : "border-white/8 glass text-zinc-400 hover:text-white"}`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-3">Editor Font Size</label>
                  <div className="flex gap-2">
                    {["Small", "Medium", "Large"].map((size, i) => (
                      <button
                        key={size}
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-medium transition-all ${i === 1 ? "border-brand-500 bg-brand-600/15 text-brand-300" : "border-white/8 glass text-zinc-400 hover:text-white"}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-3">Accent Color</label>
                  <div className="flex gap-2">
                    {["#6366f1", "#8b5cf6", "#ec4899", "#14b8a6", "#f59e0b"].map((color) => (
                      <button
                        key={color}
                        className="w-8 h-8 rounded-full border-2 border-transparent hover:border-white/30 transition-all"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
