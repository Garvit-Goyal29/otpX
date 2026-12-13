import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowPathIcon,
  CheckCircleIcon,
  CheckIcon,
  ClipboardDocumentIcon,
  CodeBracketIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  EyeIcon,
  EyeSlashIcon,
  InformationCircleIcon,
  KeyIcon,
  PlusIcon,
  ServerStackIcon,
  ShieldCheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { API_BASE_URL } from "../config/api";
import { PageWrapper } from "../components/MotionPrimitives";

const PROVIDERS = [
  { id: "gmail", label: "Gmail", activeClass: "border-[#EA4335] bg-[#EA4335] text-white font-semibold" },
  { id: "outlook", label: "Outlook", activeClass: "border-[#0078D4] bg-[#0078D4] text-white font-semibold" },
  { id: "brevo", label: "Brevo", activeClass: "border-[#0B996E] bg-[#0B996E] text-white font-semibold" },
  { id: "yahoo", label: "Yahoo!", activeClass: "border-[#6001D2] bg-[#6001D2] text-white font-semibold" },
  {
    id: "zoho",
    label: "Zoho",
    activeClass: "border-zinc-500 text-white font-semibold",
    activeStyle: {
      background: "linear-gradient(90deg, #E42527 0%, #089949 34%, #226DB4 68%, #F7B519 100%)",
    },
  },
];

const INPUT_CLASS =
  "w-full rounded border border-zinc-800 bg-[#0b0b0c] px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-600 outline-none transition-colors focus:border-emerald-400/60";

export default function DashboardPage({ authUser, onSelectKey, onAuthExpired }) {
  const [tab, setTab] = useState("keys");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [overview, setOverview] = useState({
    stats: { totalSenders: 0, totalKeys: 0, totalSent: 0, totalVerified: 0 },
    hasGuestKeyForLoginEmail: false,
    senders: [],
    keys: [],
  });

  // One-time reveal banner for newly created / rotated keys
  const [revealedKey, setRevealedKey] = useState(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // Create API key form
  const [newKeyName, setNewKeyName] = useState("");
  const [selectedSenderId, setSelectedSenderId] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);

  // Add SMTP sender form
  const [smtpProvider, setSmtpProvider] = useState("gmail");
  const [smtpEmail, setSmtpEmail] = useState("");
  const [appPass, setAppPass] = useState("");
  const [initialKeyName, setInitialKeyName] = useState("Default Key");
  const [showPass, setShowPass] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [savingSender, setSavingSender] = useState(false);
  const [guestClaimFound, setGuestClaimFound] = useState(false);

  // Two-step delete confirmation IDs & rotating ID
  const [confirmDeleteKeyId, setConfirmDeleteKeyId] = useState(null);
  const [confirmDeleteSenderId, setConfirmDeleteSenderId] = useState(null);
  const [busyKeyId, setBusyKeyId] = useState(null);

  const getToken = () =>
    window.localStorage.getItem("otpx_token") ||
    window.sessionStorage.getItem("otpx_token") ||
    "";

  const loadOverview = useCallback(async () => {
    const token = getToken();
    if (!token) {
      onAuthExpired?.();
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setError(
          data?.message ||
            `Failed to load dashboard (HTTP ${res.status}). Make sure your backend server is restarted/updated.`
        );
        return;
      }

      setOverview({
        stats: data.stats,
        hasGuestKeyForLoginEmail: data.hasGuestKeyForLoginEmail,
        senders: data.senders || [],
        keys: data.keys || [],
      });

      if (data.senders?.length) {
        setSelectedSenderId((prev) => prev || data.senders[0].id);
      }
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setLoading(false);
    }
  }, [onAuthExpired]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    const trimmed = smtpEmail.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setGuestClaimFound(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/dashboard/check-guest?email=${encodeURIComponent(trimmed)}`,
          { headers: { Authorization: `Bearer ${getToken()}` } }
        );
        const data = await res.json().catch(() => null);
        setGuestClaimFound(Boolean(res.ok && data?.hasGuest));
      } catch {
        setGuestClaimFound(false);
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [smtpEmail]);

  async function handleAddSender(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!smtpEmail.trim() || !appPass.trim()) {
      setError("SMTP email and App Password are required.");
      return;
    }

    setSavingSender(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/senders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          smtpProvider,
          smtpEmail: smtpEmail.trim(),
          appPass,
          keyName: initialKeyName.trim() || "Default Key",
        }),
      });

      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }
      if (!res.ok || !data?.success) {
        setError(data?.message || "Failed to verify and save SMTP sender.");
        return;
      }

      setSmtpEmail("");
      setAppPass("");
      setSelectedSenderId(data.sender.id);
      setNotice(data.message);

      if (data.apiKey) {
        setRevealedKey({
          key: data.apiKey,
          name: data.keyMeta?.name || initialKeyName || "Default Key",
          smtpEmail: data.sender.smtpEmail,
        });
        onSelectKey?.(data.apiKey);
      }

      await loadOverview();
      setTab("keys");
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setSavingSender(false);
    }
  }

  async function handleCreateKey(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!selectedSenderId) {
      setError("Connect an SMTP sender first before generating a key.");
      setTab("senders");
      return;
    }

    setCreatingKey(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/keys`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          senderId: selectedSenderId,
          name: newKeyName.trim() || "API Key",
        }),
      });

      const createResData = await res.json().catch(() => null);
      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }
      if (!res.ok || !createResData?.success) {
        setError(createResData?.message || "Failed to create API key.");
        return;
      }

      setNewKeyName("");
      setRevealedKey({
        key: createResData.apiKey,
        name: createResData.keyMeta.name,
        smtpEmail: createResData.keyMeta.smtpEmail,
      });
      onSelectKey?.(createResData.apiKey);
      setNotice("New API key created.");
      await loadOverview();
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setCreatingKey(false);
    }
  }

  async function handleRotateKey(keyId) {
    setError("");
    setNotice("");
    setBusyKeyId(keyId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/keys/${keyId}/rotate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }
      if (!res.ok || !data?.success) {
        setError(data?.message || "Failed to rotate API key.");
        return;
      }

      setRevealedKey({
        key: data.apiKey,
        name: data.keyMeta.name,
        smtpEmail: data.keyMeta.smtpEmail,
      });
      onSelectKey?.(data.apiKey);
      setNotice(data.message);
      await loadOverview();
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setBusyKeyId(null);
    }
  }

  async function handleDeleteKey(keyId) {
    if (confirmDeleteKeyId !== keyId) {
      setConfirmDeleteKeyId(keyId);
      return;
    }

    setError("");
    setNotice("");
    setBusyKeyId(keyId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/keys/${keyId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }
      if (!res.ok || !data?.success) {
        setError(data?.message || "Failed to delete API key.");
        return;
      }

      setConfirmDeleteKeyId(null);
      setNotice("API key deleted.");
      await loadOverview();
    } catch {
      setError("Unable to reach the otpX API server.");
    } finally {
      setBusyKeyId(null);
    }
  }

  async function handleDeleteSender(senderId) {
    if (confirmDeleteSenderId !== senderId) {
      setConfirmDeleteSenderId(senderId);
      return;
    }

    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/dashboard/senders/${senderId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        onAuthExpired?.();
        return;
      }
      if (!res.ok || !data?.success) {
        setError(data?.message || "Failed to delete SMTP sender.");
        return;
      }

      setConfirmDeleteSenderId(null);
      if (selectedSenderId === senderId) setSelectedSenderId("");
      setNotice(data.message);
      await loadOverview();
    } catch {
      setError("Unable to reach the otpX API server.");
    }
  }

  async function copyRevealedKey() {
    if (!revealedKey?.key) return;
    await navigator.clipboard.writeText(revealedKey.key);
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 1800);
  }

  const statItems = [
    { label: "SMTP Senders", value: overview.stats.totalSenders, icon: EnvelopeIcon },
    { label: "API Keys", value: overview.stats.totalKeys, icon: KeyIcon },
    { label: "OTPs Sent", value: overview.stats.totalSent, icon: ServerStackIcon },
    { label: "OTPs Verified", value: overview.stats.totalVerified, icon: ShieldCheckIcon },
  ];

  return (
    <PageWrapper className="flex min-h-[calc(100vh-3.5rem)] flex-col gap-6 py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-widest text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Developer Dashboard</span>
          </div>
          <h1 className="font-heading text-2xl font-semibold text-stone-100">
            Welcome, {authUser?.firstName || "Developer"}
          </h1>
          <p className="text-[12.5px] text-zinc-400">
            Manage multiple SMTP senders, rotate or delete API keys, and track OTP usage for{" "}
            <span className="font-mono text-zinc-300">{authUser?.email}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/playground"
            className="rounded border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-stone-100"
          >
            Playground
          </Link>
          <Link
            to="/docs"
            className="rounded border border-zinc-800 bg-[#111113] px-3 py-1.5 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-stone-100"
          >
            API Docs
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {statItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex flex-1 min-w-[140px] items-center justify-between rounded-lg border border-zinc-800 bg-[#111113] p-4"
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wider text-zinc-500">
                  {item.label}
                </span>
                <span className="font-heading text-xl font-semibold text-stone-100">
                  {loading ? "—" : item.value}
                </span>
              </div>
              <Icon className="h-4 w-4 text-zinc-500" />
            </div>
          );
        })}
      </div>

      {/* Claimable Guest SMTP Hint */}
      {overview.hasGuestKeyForLoginEmail && (
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-emerald-400/30 bg-emerald-400/10 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-[12px] leading-relaxed text-emerald-100">
            <InformationCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              An earlier guest key exists for{" "}
              <strong className="font-mono text-emerald-300">{authUser?.email}</strong>. Add it in{" "}
              <strong>SMTP Senders</strong> with your App Password to claim it and issue a fresh key.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSmtpEmail(authUser?.email || "");
              setTab("senders");
            }}
            className="shrink-0 cursor-pointer rounded bg-emerald-400 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
          >
            Claim SMTP Now
          </button>
        </div>
      )}

      {/* One-time Key Reveal Banner */}
      {revealedKey && (
        <div className="flex flex-col gap-3 rounded-lg border border-emerald-400/40 bg-[#111113] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircleIcon className="h-4 w-4 shrink-0" />
              <span className="text-xs font-medium">
                {revealedKey.name} ready ({revealedKey.smtpEmail})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRevealedKey(null)}
              className="cursor-pointer text-[11px] text-zinc-400 hover:text-zinc-200"
            >
              Dismiss
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded border border-zinc-800 bg-[#0b0b0c] px-3 py-2">
            <code className="overflow-x-auto font-mono text-xs text-stone-100">
              {revealedKey.key}
            </code>
            <button
              type="button"
              onClick={copyRevealedKey}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-zinc-800 bg-[#161618] px-2 py-1 text-[11px] text-zinc-300 hover:text-stone-100"
            >
              {copiedKey ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <ClipboardDocumentIcon className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-zinc-400">
            Copy this key now—for security, the full key cannot be displayed again after dismissing.{" "}
            <Link to="/playground" className="text-emerald-400 underline underline-offset-2">
              Test in Playground &rarr;
            </Link>
          </p>
        </div>
      )}

      {/* Feedback */}
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-900/60 bg-red-950/30 px-3 py-2 text-xs text-red-300">
          <ExclamationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && !revealedKey && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-200">
          <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex items-center gap-1 self-start rounded-md border border-zinc-800 bg-[#0b0b0c] p-1">
        {[
          { id: "keys", label: "API Keys" },
          { id: "senders", label: "SMTP Senders" },
          { id: "sdks", label: "SDK & APIs" },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative cursor-pointer rounded px-3 py-1.5 text-xs transition-colors ${
                active ? "font-medium text-zinc-950" : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="dashboard-tab-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded bg-stone-200"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: API Keys */}
      {tab === "keys" && (
        <div className="flex flex-col gap-4">
          <form
            onSubmit={handleCreateKey}
            className="flex flex-col gap-3 rounded-lg border border-zinc-800 bg-[#111113] p-4 sm:flex-row sm:items-end"
          >
            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor="key-label" className="text-[11px] font-medium text-zinc-400">
                Key Label
              </label>
              <input
                id="key-label"
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="e.g. Production App, v3 SDK"
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <label htmlFor="key-sender" className="text-[11px] font-medium text-zinc-400">
                Linked SMTP Sender
              </label>
              <select
                id="key-sender"
                value={selectedSenderId}
                onChange={(e) => setSelectedSenderId(e.target.value)}
                className={INPUT_CLASS}
              >
                {overview.senders.length === 0 ? (
                  <option value="">No SMTP sender connected yet</option>
                ) : (
                  overview.senders.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.smtpEmail} ({s.smtpProvider})
                    </option>
                  ))
                )}
              </select>
            </div>

            {overview.senders.length === 0 ? (
              <button
                type="button"
                onClick={() => setTab("senders")}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded bg-emerald-400 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>Add SMTP Sender First</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={creatingKey}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                <span>{creatingKey ? "Generating..." : "Create API Key"}</span>
              </button>
            )}
          </form>

          <div className="flex flex-col divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-[#111113]">
            {loading ? (
              <div className="p-6 text-center text-xs text-zinc-500">Loading API keys...</div>
            ) : overview.keys.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-8 text-center">
                <KeyIcon className="h-5 w-5 text-zinc-600" />
                <p className="text-xs text-zinc-400">
                  No API keys yet. Connect an SMTP sender and issue your first key.
                </p>
                <button
                  type="button"
                  onClick={() => setTab("senders")}
                  className="cursor-pointer text-[11.5px] text-emerald-400 underline underline-offset-2 hover:text-emerald-300"
                >
                  Have an older guest key? Claim it in SMTP Senders &rarr;
                </button>
              </div>
            ) : (
              overview.keys.map((item) => {
                const isBusy = busyKeyId === item.id;
                const confirming = confirmDeleteKeyId === item.id;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <span className="text-xs font-medium text-stone-100">{item.name}</span>
                        <code className="rounded border border-zinc-800 bg-[#0b0b0c] px-1.5 py-0.5 font-mono text-[11px] text-zinc-300">
                          {item.keyPreview}
                        </code>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400">
                        <span>
                          SMTP: <span className="text-zinc-300">{item.smtpEmail}</span> (
                          {item.smtpProvider})
                        </span>
                        <span className="font-mono">Sent: {item.sentCount}</span>
                        <span className="font-mono">Verified: {item.verifiedCount}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRotateKey(item.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1 text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-stone-100 disabled:opacity-50"
                      >
                        <ArrowPathIcon className="h-3 w-3" />
                        <span>Rotate</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteKey(item.id)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-[11px] transition-colors disabled:opacity-50 ${
                          confirming
                            ? "border-red-500/70 bg-red-950/50 text-red-200"
                            : "border-zinc-800 bg-[#0b0b0c] text-zinc-400 hover:border-red-900/60 hover:text-red-300"
                        }`}
                      >
                        <TrashIcon className="h-3 w-3" />
                        <span>{confirming ? "Confirm Delete" : "Delete"}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 2: SMTP Senders */}
      {tab === "senders" && (
        <div className="flex flex-col gap-4">
          <form
            onSubmit={handleAddSender}
            className="flex flex-col gap-3.5 rounded-lg border border-zinc-800 bg-[#111113] p-5"
          >
            <div className="flex flex-col gap-0.5">
              <h2 className="font-heading text-sm font-medium text-stone-100">
                Connect or Claim SMTP Sender
              </h2>
              <p className="text-[11.5px] text-zinc-400">
                You can use your login email ({authUser?.email}) or any project email. If a lost
                guest key exists on that address, verifying here reclaims it safely.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">
                SMTP Provider
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PROVIDERS.map((p) => {
                  const active = smtpProvider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSmtpProvider(p.id)}
                      style={active ? p.activeStyle : undefined}
                      className={`flex flex-1 min-w-[64px] cursor-pointer items-center justify-center rounded border px-2 py-1.5 text-[11px] transition-all ${
                        active
                          ? p.activeClass
                          : "border-zinc-800 bg-[#0b0b0c] text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="sender-email" className="text-[11px] font-medium text-zinc-400">
                    SMTP Email
                  </label>
                  {authUser?.email && smtpEmail !== authUser.email && (
                    <button
                      type="button"
                      onClick={() => setSmtpEmail(authUser.email)}
                      className="cursor-pointer text-[10.5px] text-emerald-400 hover:underline"
                    >
                      Use login email
                    </button>
                  )}
                </div>
                <input
                  id="sender-email"
                  type="email"
                  required
                  value={smtpEmail}
                  onChange={(e) => setSmtpEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className={INPUT_CLASS}
                />
                {guestClaimFound && (
                  <span className="text-[10.5px] text-emerald-400">
                    Guest key found for this email — verifying your App Password below will reclaim
                    it and replace the lost key.
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-1">
                <label htmlFor="sender-key-name" className="text-[11px] font-medium text-zinc-400">
                  Initial Key Label
                </label>
                <input
                  id="sender-key-name"
                  type="text"
                  value={initialKeyName}
                  onChange={(e) => setInitialKeyName(e.target.value)}
                  placeholder="Default Key"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <label htmlFor="sender-pass" className="text-[11px] font-medium text-zinc-400">
                  SMTP App Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowHelp((v) => !v)}
                  className="flex cursor-pointer items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-300"
                >
                  <InformationCircleIcon className="h-3.5 w-3.5" />
                  <span>How to get one?</span>
                </button>
              </div>
              <div className="relative">
                <input
                  id="sender-pass"
                  type={showPass ? "text" : "password"}
                  required
                  value={appPass}
                  onChange={(e) => setAppPass(e.target.value)}
                  placeholder="16-character app password"
                  className={`${INPUT_CLASS} pr-9 font-mono`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-2.5 flex cursor-pointer items-center text-zinc-500 hover:text-zinc-300"
                >
                  {showPass ? (
                    <EyeSlashIcon className="h-3.5 w-3.5" />
                  ) : (
                    <EyeIcon className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              {showHelp && (
                <p className="mt-1 rounded border border-zinc-800/80 bg-[#0b0b0c] p-2 text-[11px] leading-relaxed text-zinc-400">
                  Enable 2-Step Verification and generate a 16-character <strong>App Password</strong>{" "}
                  for Gmail/Outlook/Yahoo/Zoho, or use your Brevo SMTP key.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={savingSender}
              className="w-fit cursor-pointer rounded bg-gradient-to-b from-stone-100 to-stone-300 px-3.5 py-1.5 text-xs font-medium text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {savingSender ? "Verifying SMTP..." : "Verify & Save SMTP Sender"}
            </button>
          </form>

          <div className="flex flex-col divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-[#111113]">
            {overview.senders.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-500">
                No SMTP senders connected under this account yet.
              </div>
            ) : (
              overview.senders.map((sender) => {
                const confirming = confirmDeleteSenderId === sender.id;
                const linkedKeyCount = overview.keys.filter(
                  (k) => String(k.senderId) === String(sender.id)
                ).length;
                return (
                  <div
                    key={sender.id}
                    className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        <span className="text-xs font-medium text-stone-100">
                          {sender.smtpEmail}
                        </span>
                        <span className="rounded border border-zinc-800 bg-[#0b0b0c] px-1.5 py-0.5 font-mono text-[10px] uppercase text-zinc-400">
                          {sender.smtpProvider}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-500">
                        Port {sender.port} &middot; {linkedKeyCount}{" "}
                        {linkedKeyCount === 1 ? "key" : "keys"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSenderId(sender.id);
                          setTab("keys");
                        }}
                        className="inline-flex w-fit cursor-pointer items-center gap-1 rounded border border-zinc-800 bg-[#0b0b0c] px-2.5 py-1 text-[11px] text-zinc-300 transition-colors hover:border-zinc-700 hover:text-emerald-400"
                      >
                        <PlusIcon className="h-3 w-3" />
                        <span>New Key</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSender(sender.id)}
                        className={`inline-flex w-fit cursor-pointer items-center gap-1 rounded border px-2.5 py-1 text-[11px] transition-colors ${
                          confirming
                            ? "border-red-500/70 bg-red-950/50 text-red-200"
                            : "border-zinc-800 bg-[#0b0b0c] text-zinc-400 hover:border-red-900/60 hover:text-red-300"
                        }`}
                      >
                        <TrashIcon className="h-3 w-3" />
                        <span>{confirming ? "Confirm Remove (+ Keys)" : "Remove"}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 3: SDK & Future APIs */}
      {tab === "sdks" && (
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex flex-1 flex-col gap-2 rounded-lg border border-zinc-800 bg-[#111113] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-emerald-400">
                Live Today
              </span>
              <CodeBracketIcon className="h-4 w-4 text-zinc-500" />
            </div>
            <h2 className="font-heading text-sm font-medium text-stone-100">
              v1 & v2 REST OTP API
            </h2>
            <p className="text-[12px] leading-relaxed text-zinc-400">
              Every API key created in this Dashboard works immediately with{" "}
              <code className="text-zinc-300">POST /api/send</code> and{" "}
              <code className="text-zinc-300">POST /api/verify</code> and tracks delivery usage
              automatically.
            </p>
            <Link
              to="/docs"
              className="mt-1 w-fit text-xs text-emerald-400 underline underline-offset-2"
            >
              Read REST Docs &rarr;
            </Link>
          </div>

          <div className="flex flex-1 flex-col gap-2.5 rounded-lg border border-emerald-400/25 bg-[#111113] p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-emerald-400">
                Live in v3 &middot; Official SDK
              </span>
              <KeyIcon className="h-4 w-4 text-emerald-400/80" />
            </div>
            <h2 className="font-heading text-sm font-medium text-stone-100">
              npm install otpx-sdk
            </h2>
            <p className="text-[12px] leading-relaxed text-zinc-400">
              Drop any Dashboard key above directly into{" "}
              <code className="text-zinc-300">otpx-sdk</code> (Node.js &gt;= 22) — the exact same SDK
              used to verify otpX signup accounts:
            </p>
            <pre className="overflow-x-auto rounded border border-zinc-800 bg-[#0b0b0c] p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
{`import OtpX from "otpx-sdk";

const otpx = new OtpX(process.env.OTPX_API_KEY);
const { requestId } = await otpx.send("user@example.com");
const res = await otpx.verify(requestId, "123456");`}
            </pre>
            <Link
              to="/sdk"
              className="mt-1 w-fit text-xs text-emerald-400 underline underline-offset-2"
            >
              Open SDK Page &rarr;
            </Link>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
