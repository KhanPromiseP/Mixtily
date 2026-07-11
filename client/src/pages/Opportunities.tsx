import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { Search, MapPin, Globe, Calendar, Briefcase, Leaf } from "lucide-react";
import { useState } from "react";
import PublicLayout from "@/components/PublicLayout";

export default function Opportunities() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [remoteFilter, setRemoteFilter] = useState("all");

  const opportunitiesQuery = trpc.opportunities.list.useQuery({
    category: categoryFilter === "all" ? undefined : categoryFilter || undefined,
    remote: remoteFilter === "all" ? undefined : remoteFilter === "true" ? true : remoteFilter === "false" ? false : undefined,
    limit: 50,
  });

  const filtered = (opportunitiesQuery.data || []).filter((opp) =>
    opp.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    opp.organization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PublicLayout>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h1 className="text-4xl font-bold text-gray-900">Browse Opportunities</h1>
          <p className="text-gray-600 mt-2">Explore jobs, internships, scholarships, and grants</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <Input placeholder="Search opportunities..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger><SelectValue placeholder="All categories" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  <SelectItem value="job">Jobs</SelectItem>
                  <SelectItem value="internship">Internships</SelectItem>
                  <SelectItem value="scholarship">Scholarships</SelectItem>
                  <SelectItem value="grant">Grants</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Work Type</label>
              <Select value={remoteFilter} onValueChange={setRemoteFilter}>
                <SelectTrigger><SelectValue placeholder="All types" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  <SelectItem value="true">Remote</SelectItem>
                  <SelectItem value="false">On-site</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {opportunitiesQuery.isLoading ? (
          <div className="text-center py-12">
            <Leaf className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Loading opportunities...</p>
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-0 shadow-md">
            <CardContent className="pt-12 pb-12 text-center">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No opportunities found. Try adjusting your filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((opp) => (
              <Card key={opp.id} className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => navigate(`/opportunity/${opp.id}`)}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">{opp.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{opp.organization}</p>
                    </div>
                    <div>
                      <Badge className="bg-emerald-100 text-emerald-800 capitalize">{opp.category}</Badge>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      {opp.location && (
                        <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-emerald-600" /><span>{opp.location}</span></div>
                      )}
                      {opp.remote && (
                        <div className="flex items-center gap-2"><Globe className="w-4 h-4 text-emerald-600" /><span>Remote available</span></div>
                      )}
                      {opp.deadline && (
                        <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-emerald-600" /><span>Deadline: {new Date(opp.deadline).toLocaleDateString()}</span></div>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-3">{opp.description}</p>
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" size="sm"
                      onClick={(e) => { e.stopPropagation(); navigate(`/opportunity/${opp.id}`); }}>
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
