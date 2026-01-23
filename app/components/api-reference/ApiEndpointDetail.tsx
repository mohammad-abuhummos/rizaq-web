import { ArrowLeftIcon, ClipboardIcon, CheckIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { apiEndpoints, type ApiEndpoint } from "../../lib/data/api-endpoints";

interface ApiEndpointDetailProps {
  endpointId: string;
  onBack: () => void;
}

const methodColors = {
  GET: "bg-green-100 text-green-800",
  POST: "bg-blue-100 text-blue-800",
  PUT: "bg-yellow-100 text-yellow-800",
  DELETE: "bg-red-100 text-red-800",
  PATCH: "bg-purple-100 text-purple-800",
};

export function ApiEndpointDetail({ endpointId, onBack }: ApiEndpointDetailProps) {
  const endpoint = apiEndpoints.find((e) => e.id === endpointId);
  const [copied, setCopied] = useState<string | null>(null);

  if (!endpoint) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Endpoint not found</p>
        <button
          onClick={onBack}
          className="mt-4 text-blue-600 hover:text-blue-800"
        >
          Go back
        </button>
      </div>
    );
  }

  const fullUrl = endpoint.baseUrl
    ? `${endpoint.baseUrl}${endpoint.path}`
    : endpoint.path;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span
              className={`px-3 py-1 rounded text-sm font-semibold ${
                methodColors[endpoint.method]
              }`}
            >
              {endpoint.method}
            </span>
            <h1 className="text-2xl font-bold text-gray-900">{endpoint.title}</h1>
          </div>
          {endpoint.category && (
            <span className="text-sm text-gray-500 capitalize">
              Category: {endpoint.category}
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {endpoint.description && (
        <div className="mb-6">
          <p className="text-gray-700 leading-relaxed">{endpoint.description}</p>
        </div>
      )}

      {/* URL */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-gray-700">Endpoint URL</h2>
          <button
            onClick={() => copyToClipboard(fullUrl, "url")}
            className="p-1.5 hover:bg-gray-100 rounded transition-colors"
            title="Copy URL"
          >
            {copied === "url" ? (
              <CheckIcon className="h-4 w-4 text-green-600" />
            ) : (
              <ClipboardIcon className="h-4 w-4 text-gray-600" />
            )}
          </button>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <code className="text-sm text-gray-800 font-mono break-all">{fullUrl}</code>
        </div>
      </div>

      {/* Query Parameters */}
      {endpoint.queryParameters && endpoint.queryParameters.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Query Parameters</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Parameter
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Type
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Required
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {endpoint.queryParameters.map((param, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 text-sm font-mono text-gray-900">
                      {param.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{param.type}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {param.required ? (
                        <span className="text-red-600 font-semibold">Yes</span>
                      ) : (
                        <span className="text-gray-400">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{param.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Request Body */}
      {endpoint.requestBody && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Request Body</h2>
            <button
              onClick={() => copyToClipboard(endpoint.requestBody!, "request")}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              title="Copy Request Body"
            >
              {copied === "request" ? (
                <CheckIcon className="h-4 w-4 text-green-600" />
              ) : (
                <ClipboardIcon className="h-4 w-4 text-gray-600" />
              )}
            </button>
          </div>
          <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-gray-100 font-mono">
              <code>{endpoint.requestBody}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Response Example */}
      {endpoint.responseExample && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">Response Example</h2>
            <button
              onClick={() => copyToClipboard(endpoint.responseExample!, "response")}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              title="Copy Response"
            >
              {copied === "response" ? (
                <CheckIcon className="h-4 w-4 text-green-600" />
              ) : (
                <ClipboardIcon className="h-4 w-4 text-gray-600" />
              )}
            </button>
          </div>
          <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-gray-100 font-mono">
              <code>{endpoint.responseExample}</code>
            </pre>
          </div>
        </div>
      )}

      {/* cURL Example */}
      {endpoint.curlExample && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-700">cURL Example</h2>
            <button
              onClick={() => copyToClipboard(endpoint.curlExample!, "curl")}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              title="Copy cURL"
            >
              {copied === "curl" ? (
                <CheckIcon className="h-4 w-4 text-green-600" />
              ) : (
                <ClipboardIcon className="h-4 w-4 text-gray-600" />
              )}
            </button>
          </div>
          <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
            <pre className="text-sm text-gray-100 font-mono">
              <code>{endpoint.curlExample}</code>
            </pre>
          </div>
        </div>
      )}

      {/* Notes */}
      {endpoint.notes && endpoint.notes.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Notes</h2>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-600">
            {endpoint.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
