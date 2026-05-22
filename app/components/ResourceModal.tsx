"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import type { Category, Resource } from "../types/resource";
const CATEGORIES: Category[] = [
  "ARTICLE","VIDEO","COURSE","BOOK","PODCAST","TOOL","DOCUMENTATION","TUTORIAL","OTHER",
];

interface Props {
  resource?: Resource | null;
  onClose: () => void;
  onSubmit: (form: FormData) => Promise<void>;
}

export default function ResourceModal({ resource, onClose, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("ARTICLE");
  const [expectedDate, setExpectedDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resource) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTitle(resource.title);
      setDescription(resource.description);
      setCategory(resource.category);
      setExpectedDate(resource.expected_date?.toDateString().slice(0, 10) ?? "");
    }
  }, [resource]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const form = new FormData();
    form.append("title", title);
    form.append("description", description);
    form.append("category", category);
    if (expectedDate) form.append("expected_date", expectedDate);
    if (file) form.append("thumbnail", file);
    setLoading(true);
    try { await onSubmit(form); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-medium text-gray-900">
            {resource ? "Edit resource" : "Add resource"}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-xl leading-none">×</button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Title</label>
            <input
              className="w-full border border-gray-200 rounded-lg text-black px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
              value={title} onChange={e => setTitle(e.target.value)} required
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Description</label>
            <textarea
              className="w-full text-black border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400 resize-none"
              rows={3} value={description} onChange={e => setDescription(e.target.value)} required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Category</label>
              <select
                className="w-full border text-black border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400 bg-white"
                value={category} onChange={e => setCategory(e.target.value as Category)}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Study by</label>
              <input
                type="date" className="w-full text-black border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                value={expectedDate} onChange={e => setExpectedDate(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Thumbnail</label>
            <input
              type="file" accept="image/*"
              className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-gray-200 file:text-xs file:text-gray-600 file:bg-white hover:file:bg-gray-50"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="button" onClick={onClose}
              className="flex-1 border border-gray-200 rounded-lg py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit" disabled={loading}
              className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}