import type { Resource } from "../types/resource";


const CATEGORY_COLORS: Record<string, string> = {
  ARTICLE:       "bg-blue-50 text-blue-700",
  VIDEO:         "bg-red-50 text-red-700",
  COURSE:        "bg-purple-50 text-purple-700",
  BOOK:          "bg-amber-50 text-amber-700",
  PODCAST:       "bg-green-50 text-green-700",
  TOOL:          "bg-cyan-50 text-cyan-700",
  DOCUMENTATION: "bg-slate-50 text-slate-700",
  TUTORIAL:      "bg-orange-50 text-orange-700",
  OTHER:         "bg-gray-50 text-gray-700",
};

interface Props {
  resource: Resource;
  onEdit: (r: Resource) => void;
  onDelete: () => void;
}

export default function ResourceCard({ resource, onEdit, onDelete }: Props) {
  const colorClass = CATEGORY_COLORS[resource.category] ?? CATEGORY_COLORS.OTHER;

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-3 hover:border-gray-200 transition-colors">
      {resource.thumbnail_url && (
        <img
          src={resource.thumbnail_url}
          alt={resource.title}
          className="w-full h-36 object-cover rounded-lg bg-gray-50"
        />
      )}
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-medium text-gray-900 text-sm leading-snug line-clamp-2">
          {resource.title}
        </h3>
        <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium ${colorClass}`}>
          {resource.category}
        </span>
      </div>
      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
        {resource.description}
      </p>
      {resource.expected_date && (
        <p className="text-xs text-gray-400">
          Study by {new Date(resource.expected_date).toLocaleDateString()}
        </p>
      )}
      <div className="flex gap-2 mt-auto pt-1">
        <button
          onClick={() => onEdit(resource)}
          className="text-xs text-gray-500 hover:text-gray-900 border border-gray-100 hover:border-gray-200 rounded-lg px-3 py-1.5 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={onDelete}
          className="text-xs text-red-400 hover:text-red-600 border border-red-50 hover:border-red-100 rounded-lg px-3 py-1.5 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}