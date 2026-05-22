"use client";

import { useState, useEffect, useMemo } from "react";
import Header from "../components/Header";
import ResourceCard from "../components/ResourceCard";
import ResourceModal from "../components/ResourceModal";
import type { Category, Resource } from "../types/resource";
import {
  createResource,
  deleteResourceById,
  getAllResources,
  updateResource,
} from "../actions/resource";
import { authClient } from "../lib/auth-client";

const CATEGORIES: Category[] = [
  "ARTICLE",
  "VIDEO",
  "COURSE",
  "BOOK",
  "PODCAST",
  "TOOL",
  "DOCUMENTATION",
  "TUTORIAL",
  "OTHER",
];

export default function DashboardPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Resource | null>(null);
  const [deleting, setDeleting] = useState<Resource | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data: session } = authClient.useSession();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "date">("newest");

  useEffect(() => {
    getAllResources()
      .then((result) => {
        if (result.success) setResources(result.data);
        else setError(result.message);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...resources];
    if (search)
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(search.toLowerCase()) ||
          r.description.toLowerCase().includes(search.toLowerCase()),
      );
    if (categoryFilter !== "ALL")
      list = list.filter((r) => r.category === categoryFilter);
    if (sortBy === "newest")
      list.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    if (sortBy === "oldest")
      list.sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
    if (sortBy === "date")
      list.sort((a, b) => {
        if (!a.expected_date) return 1;
        if (!b.expected_date) return -1;
        return +new Date(a.expected_date) - +new Date(b.expected_date);
      });
    return list;
  }, [resources, search, categoryFilter, sortBy]);

  const handleCreate = async (form: FormData) => {
    if (!session?.user.id) return;
    const result = await createResource(session.user.id, form);
    if (result.success) {
      setResources((prev) => [result.data, ...prev]);
      setModalOpen(false);
    } else {
      setError(result.message);
    }
  };

  const handleUpdate = async (form: FormData) => {
    if (!editing) return;
    const result = await updateResource(editing.id, form);
    if (result.success) {
      setResources((prev) =>
        prev.map((r) => (r.id === result.data.id ? result.data : r)),
      );
      setEditing(null);
    } else {
      setError(result.message);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      const result = await deleteResourceById(deleting.id);
      if (result.success) {
        setResources((prev) => prev.filter((r) => r.id !== deleting.id));
        setDeleting(null);
      } else {
        setError(result.message);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg flex justify-between">
            {error}
            <button onClick={() => setError(null)} className="ml-4 font-medium">
              ✕
            </button>
          </div>
        )}

        {/* toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            placeholder="Search resources..."
            className="flex-1 border text-black border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-gray-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="border text-black border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-gray-400"
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as Category | "ALL")
            }
          >
            <option value="ALL">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            className="border border-gray-200 text-black rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-gray-400"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="date">Study date</option>
          </select>
          <button
            onClick={() => setModalOpen(true)}
            className="bg-gray-900 text-white rounded-lg px-4 py-2 box-content text-sm hover:bg-gray-700 transition-colors"
          >
            + Add resource
          </button>
        </div>

        {/* grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white border border-gray-100 rounded-xl h-48 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">
            {resources.length === 0
              ? "No resources yet. Add your first one!"
              : "No results match your filters."}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r) => (
              <ResourceCard
                key={r.id}
                resource={r}
                onEdit={setEditing}
                onDelete={() => setDeleting(r)}
              />
            ))}
          </div>
        )}
      </main>

      {/* create / edit modal */}
      {(modalOpen || editing) && (
        <ResourceModal
          resource={editing}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onSubmit={editing ? handleUpdate : handleCreate}
        />
      )}

      {/* delete confirmation modal */}
      {deleting && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <path d="M9 6V4h6v2" />
                </svg>
              </div>
              <h2 className="font-medium text-gray-900 text-sm">
                Delete resource
              </h2>
            </div>
            <p className="text-sm text-gray-500 mb-1 ml-12">
              Are you sure you want to delete
            </p>
            <p className="text-sm font-medium text-gray-800 mb-5 ml-12 line-clamp-1">
              &quot;{deleting.title}&quot;?
            </p>
            <p className="text-xs text-gray-400 mb-5 ml-12">
              This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleting(null)}
                disabled={deleteLoading}
                className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-lg py-2 text-sm transition-colors disabled:opacity-50"
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
