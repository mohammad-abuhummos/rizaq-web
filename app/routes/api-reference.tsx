import type { Route } from "./+types/api-reference";
import { useState, useMemo } from "react";
import { PageLayout } from "../components/PageLayout";
import { ApiEndpointCard } from "../components/api-reference/ApiEndpointCard";
import { ApiEndpointDetail } from "../components/api-reference/ApiEndpointDetail";
import { SearchBar } from "../components/api-reference/SearchBar";
import { CategoryFilter } from "../components/api-reference/CategoryFilter";
import { apiEndpoints } from "../lib/data/api-endpoints";
import type { ApiEndpoint } from "../lib/data/api-endpoints";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "API Reference - Rizaq" },
    {
      name: "description",
      content: "Complete API endpoints reference for Rizaq Agricultural Marketplace",
    },
  ];
}

type EndpointCategory = "all" | "dashboard" | "market-analysis" | "charts" | "filters";

export default function ApiReference() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<EndpointCategory>("all");
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);

  const filteredEndpoints = useMemo(() => {
    return apiEndpoints.filter((endpoint) => {
      const matchesSearch =
        searchQuery === "" ||
        endpoint.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
        endpoint.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        endpoint.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        endpoint.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || endpoint.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  const categories = useMemo(() => {
    const cats = new Set(apiEndpoints.map((e) => e.category));
    return Array.from(cats);
  }, []);

  return (
    <PageLayout showSidebar={false}>
      <div className="max-w-7xl mx-auto" style={{ direction: "ltr" }}>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">API Reference</h1>
          <p className="text-lg text-gray-600">
            Complete documentation for all API endpoints in the Rizaq Agricultural Marketplace
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
          <CategoryFilter
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-gray-600">
          Showing {filteredEndpoints.length} of {apiEndpoints.length} endpoints
        </div>

        {/* Endpoints Grid */}
        {selectedEndpoint ? (
          <ApiEndpointDetail
            endpointId={selectedEndpoint}
            onBack={() => setSelectedEndpoint(null)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEndpoints.map((endpoint) => (
              <ApiEndpointCard
                key={endpoint.id}
                endpoint={endpoint}
                onClick={() => setSelectedEndpoint(endpoint.id)}
              />
            ))}
          </div>
        )}

        {filteredEndpoints.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No endpoints found matching your criteria.</p>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
