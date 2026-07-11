import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useLocation } from "wouter";
import { Search, MapPin, Globe, Calendar, Briefcase, Leaf } from "lucide-react";
import { toast } from "sonner";

export default function Discover() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [remoteFilter, setRemoteFilter] = useState("");

  const opportunitiesQuery = trpc.opportunities.list.useQuery({
    category: categoryFilter || undefined,
    remote: remoteFilter === "true" ? true : remoteFilter === "false" ? false : undefined,
    limit: 50,
  });

  const saveOpportunity = trpc.saved.save.useMutation({
    onSuccess: () => {
      toast.success("Opportunity saved!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save opportunity");
    },
  });

  const filteredOpportunities = (opportunitiesQuery.data || []).filter((opp) =>
    opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opp.organization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Discover Opportunities</h1>
          <p className="text-gray-600 mt-2">Browse and find opportunities that match your interests</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Search & Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input
                  placeholder="Search opportunities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  <SelectItem value="job">Jobs</SelectItem>
                  <SelectItem value="internship">Internships</SelectItem>
                  <SelectItem value="scholarship">Scholarships</SelectItem>
                  <SelectItem value="grant">Grants</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Remote Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Work Type</label>
              <Select value={remoteFilter} onValueChange={setRemoteFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All types</SelectItem>
                  <SelectItem value="true">Remote</SelectItem>
                  <SelectItem value="false">On-site</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing <span className="font-semibold">{filteredOpportunities.length}</span> opportunities
          </p>
        </div>

        {/* Opportunities Grid */}
        {opportunitiesQuery.isLoading ? (
          <div className="text-center py-12">
            <Leaf className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Loading opportunities...</p>
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <Card className="border-0 shadow-md">
            <CardContent className="pt-12 pb-12 text-center">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No opportunities found. Try adjusting your filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOpportunities.map((opp) => (
              <Card
                key={opp.id}
                className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/opportunities/${opp.id}`)}
              >
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Title & Org */}
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">{opp.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{opp.organization}</p>
                    </div>

                    {/* Category Badge */}
                    <div>
                      <Badge className="bg-emerald-100 text-emerald-800 capitalize">
                        {opp.category}
                      </Badge>
                    </div>

                    {/* Details */}
                    <div className="space-y-2 text-sm text-gray-600">
                      {opp.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-emerald-600" />
                          <span>{opp.location}</span>
                        </div>
                      )}
                      {opp.remote && (
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-emerald-600" />
                          <span>Remote available</span>
                        </div>
                      )}
                      {opp.deadline && (
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-emerald-600" />
                          <span>Deadline: {new Date(opp.deadline).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Description Preview */}
                    <p className="text-sm text-gray-600 line-clamp-3">{opp.description}</p>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4">
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/opportunities/${opp.id}`);
                        }}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        size="sm"
                      >
                        View Details
                      </Button>
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          saveOpportunity.mutate({ opportunityId: opp.id });
                        }}
                        variant="outline"
                        size="sm"
                        disabled={saveOpportunity.isPending}
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
