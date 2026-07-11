import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { MapPin, Globe, Calendar, Briefcase, Leaf, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function SavedOpportunities() {
  const [, navigate] = useLocation();

  const savedQuery = trpc.saved.list.useQuery();

  const handleRemove = (opportunityId: number) => {
    toast.info("Remove functionality coming soon");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved Opportunities</h1>
          <p className="text-gray-600 mt-2">Your bookmarked opportunities</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {savedQuery.isLoading ? (
          <div className="text-center py-12">
            <Leaf className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Loading saved opportunities...</p>
          </div>
        ) : !savedQuery.data || savedQuery.data.length === 0 ? (
          <Card className="border-0 shadow-md">
            <CardContent className="pt-12 pb-12 text-center">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-6">You haven't saved any opportunities yet</p>
              <Button
                onClick={() => navigate("/discover")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Explore Opportunities
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {savedQuery.data.map((saved) => (
              <Card
                key={saved.id}
                className="border-0 shadow-md hover:shadow-lg transition-shadow"
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 cursor-pointer" onClick={() => navigate(`/opportunities/${saved.opportunityId}`)}>
                      <h3 className="text-lg font-semibold text-gray-900">Opportunity #{saved.opportunityId}</h3>
                      <p className="text-sm text-gray-600 mt-2">Saved on {new Date(saved.createdAt).toLocaleDateString()}</p>
                      <Badge className="mt-3 bg-emerald-100 text-emerald-800">
                        {saved.status}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => navigate(`/opportunities/${saved.opportunityId}`)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        size="sm"
                      >
                        View
                      </Button>
                      <Button
                        onClick={() => handleRemove(saved.opportunityId)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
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
