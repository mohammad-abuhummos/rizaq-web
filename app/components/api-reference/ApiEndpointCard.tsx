import { ArrowRightIcon } from "@heroicons/react/24/outline";
import type { ApiEndpoint } from "../../lib/data/api-endpoints";

interface ApiEndpointCardProps {
  endpoint: ApiEndpoint;
  onClick: () => void;
}

const methodColors = {
  GET: "bg-green-100 text-green-800",
  POST: "bg-blue-100 text-blue-800",
  PUT: "bg-yellow-100 text-yellow-800",
  DELETE: "bg-red-100 text-red-800",
  PATCH: "bg-purple-100 text-purple-800",
};

export function ApiEndpointCard({ endpoint, onClick }: ApiEndpointCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <span
          className={`px-2.5 py-1 rounded text-xs font-semibold ${
            methodColors[endpoint.method]
          }`}
        >
          {endpoint.method}
        </span>
        <ArrowRightIcon className="h-5 w-5 text-gray-400" />
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-2">{endpoint.title}</h3>

      {endpoint.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{endpoint.description}</p>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">Path:</span>
          <code className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-800 font-mono">
            {endpoint.path}
          </code>
        </div>

        {endpoint.category && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500">Category:</span>
            <span className="text-xs text-gray-700 capitalize">{endpoint.category}</span>
          </div>
        )}
      </div>
    </div>
  );
}
