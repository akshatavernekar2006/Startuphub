"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import StartupCard from "@/components/StartupCard";

export default function DashboardPage() {
  const {
    user,
    startups,
    favorites,
    createStartup,
    updateStartup,
    deleteStartup,
    logout
  } = useApp();

  // Modal state for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStartupId, setEditingStartupId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form inputs state
  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    industry: "AI",
    funding: "$1.0M",
    fundingAmount: 1000000,
    batch: "YC W24",
    location: "San Francisco, CA",
    description: "",
    website: "https://",
    foundedYear: 2024
  });

  // Open modal for creating a new startup
  const handleOpenCreateModal = () => {
    setEditingStartupId(null);
    setFormData({
      name: "",
      tagline: "",
      industry: "AI",
      funding: "$1.0M",
      fundingAmount: 1000000,
      batch: "YC W24",
      location: "San Francisco, CA",
      description: "",
      website: "https://",
      foundedYear: 2024
    });
    setIsModalOpen(true);
  };

  // Open modal for editing an existing startup
  const handleOpenEditModal = (startup) => {
    setEditingStartupId(startup.id);
    setFormData({
      name: startup.name || "",
      tagline: startup.tagline || "",
      industry: startup.industry || "AI",
      funding: startup.funding || "$1.0M",
      fundingAmount: startup.fundingAmount || 1000000,
      batch: startup.batch || "YC W24",
      location: startup.location || "San Francisco, CA",
      description: startup.description || "",
      website: startup.website || "https://",
      foundedYear: startup.foundedYear || 2024
    });
    setIsModalOpen(true);
  };

  // Handle Form Submit: [C]REATE or [U]PDATE in Firebase
  const handleSubmitStartup = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingStartupId) {
        // [U]PDATE existing startup in Firebase Realtime DB
        await updateStartup(editingStartupId, {
          ...formData,
          fundingAmount: Number(formData.fundingAmount)
        });
      } else {
        // [C]REATE new startup in Firebase Realtime DB
        await createStartup({
          ...formData,
          fundingAmount: Number(formData.fundingAmount),
          featured: false,
          founders: [{ name: user?.name || "Founder", role: "CEO", bio: "Startup Creator" }]
        });
      }
      setIsModalOpen(false);
    } catch (err) {
      alert("Failed to save to Firebase: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle [D]ELETE in Firebase
  const handleDeleteStartup = async (id, name) => {
    if (confirm(`Are you sure you want to delete "${name}" from Firebase Realtime Database?`)) {
      try {
        await deleteStartup(id);
      } catch (err) {
        alert("Failed to delete: " + err.message);
      }
    }
  };

  // Saved bookmarks list
  const bookmarkedStartups = startups.filter((s) => favorites.includes(s.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Founder Dashboard
            </h1>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
              Firebase Realtime DB Connected
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Authenticated as: <span className="font-semibold text-slate-200">{user?.email || "Guest"}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenCreateModal}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition"
          >
            + Create New Startup (Firebase CRUD)
          </button>
          {user && (
            <button
              onClick={logout}
              className="rounded-xl border border-slate-700 bg-slate-900/60 px-3.5 py-2.5 text-xs font-medium text-rose-400 hover:bg-slate-800 transition"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-[#0d131f]/60 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">Database Records</p>
          <p className="mt-2 text-3xl font-extrabold text-white">{startups.length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0d131f]/60 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">Saved Bookmarks</p>
          <p className="mt-2 text-3xl font-extrabold text-indigo-400">{favorites.length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0d131f]/60 p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">Live Sync Status</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-400">Active ✓</p>
        </div>
      </div>

      {/* Startup Management Section (CRUD Actions) */}
      <div className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">All Startups in Realtime Database</h2>
            <p className="text-xs text-slate-400">Perform live Create, Read, Update, and Delete operations.</p>
          </div>
        </div>

        <div className="space-y-3">
          {startups.slice(0, 5).map((startup) => (
            <div
              key={startup.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#0d131f]/70 p-4 transition hover:border-slate-700"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 font-bold">
                  {startup.name[0]}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-100">{startup.name}</h3>
                  <p className="text-xs text-slate-400">{startup.tagline}</p>
                  <div className="mt-1 flex gap-2 text-[11px] text-slate-400">
                    <span className="text-emerald-400 font-medium">{startup.funding}</span>
                    <span>•</span>
                    <span>{startup.industry}</span>
                    <span>•</span>
                    <span>{startup.batch}</span>
                  </div>
                </div>
              </div>

              {/* CRUD Action Buttons */}
              <div className="flex items-center gap-2">
                <Link
                  href={`/startups/${startup.id}`}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  View
                </Link>
                <button
                  onClick={() => handleOpenEditModal(startup)}
                  className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20"
                >
                  Edit (Update)
                </button>
                <button
                  onClick={() => handleDeleteStartup(startup.id, startup.name)}
                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Bookmarks Section */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-white mb-4">
          Saved Bookmarks ({favorites.length})
        </h2>
        {bookmarkedStartups.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarkedStartups.map((s) => (
              <StartupCard key={s.id} startup={s} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
            No bookmarks saved yet. Explore startups and click the heart icon.
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0d131f] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">
                {editingStartupId ? "Edit Startup (Update)" : "Create New Startup (Create)"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitStartup} className="mt-4 space-y-3">
              <div>
                <label className="text-xs text-slate-300">Startup Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300">Tagline / Short Pitch</label>
                <input
                  type="text"
                  required
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300">Industry</label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 focus:outline-none"
                  >
                    <option value="AI">AI</option>
                    <option value="DevTools">DevTools</option>
                    <option value="Fintech">Fintech</option>
                    <option value="ClimateTech">ClimateTech</option>
                    <option value="HealthTech">HealthTech</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-300">Batch / Cohort</label>
                  <input
                    type="text"
                    value={formData.batch}
                    onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-300">Funding Text (e.g. $2.5M)</label>
                  <input
                    type="text"
                    value={formData.funding}
                    onChange={(e) => setFormData({ ...formData, funding: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-300">Numeric Funding (for sorting)</label>
                  <input
                    type="number"
                    value={formData.fundingAmount}
                    onChange={(e) => setFormData({ ...formData, fundingAmount: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-300">Full Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {submitting ? "Saving to Firebase..." : editingStartupId ? "Update Startup" : "Create Startup"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}