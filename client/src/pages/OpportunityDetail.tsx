import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { useRoute, useLocation } from "wouter";
import { MapPin, Globe, Calendar, DollarSign, BookOpen, Zap, ArrowLeft, ExternalLink, Bookmark } from "lucide-react";
import { toast } from "sonner";

export default function OpportunityDetail() {
  const [match, params] = useRoute<{ id: string }>("/opportunity/:id");
  const [, navigate] = useLocation();
  const opportunityId = parseInt(params?.id || "0");

  const opportunityQuery = trpc.opportunities.get.useQuery(
    { id: opportunityId },
    { enabled: !!opportunityId }
  );

  const saveOpportunity = trpc.saved.save.useMutation({
    onSuccess: () => {
      toast.success("Opportunity saved!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save opportunity");
    },
  });

  const opp = opportunityQuery.data;

  if (opportunityQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Zap className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading opportunity...</p>
        </div>
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-6">Opportunity not found</p>
          <Button onClick={() => navigate("/opportunities")} className="bg-emerald-600 hover:bg-emerald-700 text-white">
            Back to Opportunities
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Button onClick={() => navigate("/opportunities")} variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">{opp.title}</h1>
          <p className="text-lg text-gray-600 mt-2">{opp.organization}</p>
          <div className="flex gap-2 mt-4">
            <Badge className="bg-emerald-100 text-emerald-800 capitalize">{opp.category}</Badge>
            {opp.remote && <Badge className="bg-blue-100 text-blue-800">Remote</Badge>}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>About This Opportunity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">{opp.description}</p>
              </CardContent>
            </Card>

            {/* Requirements */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle>Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {opp.requiredExperience && (
                  <div>
                    <p className="font-medium text-gray-900 mb-2">Experience</p>
                    <p className="text-gray-600">{opp.requiredExperience}+ years required</p>
                  </div>
                )}

                {opp.requiredEducation && (opp.requiredEducation as string[]).length > 0 && (
                  <div>
                    <p className="font-medium text-gray-900 mb-2">Education</p>
                    <div className="flex flex-wrap gap-2">
                      {(opp.requiredEducation as string[]).map((edu) => (
                        <Badge key={edu} variant="secondary">{edu}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {opp.requiredSkills && (opp.requiredSkills as string[]).length > 0 && (
                  <div>
                    <p className="font-medium text-gray-900 mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {(opp.requiredSkills as string[]).map((skill) => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {opp.requiredLanguages && (opp.requiredLanguages as string[]).length > 0 && (
                  <div>
                    <p className="font-medium text-gray-900 mb-2">Languages</p>
                    <div className="flex flex-wrap gap-2">
                      {(opp.requiredLanguages as string[]).map((lang) => (
                        <Badge key={lang} variant="secondary">{lang}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Additional Info */}
            {opp.tags && (opp.tags as string[]).length > 0 && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle>Tags</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {(opp.tags as string[]).map((tag) => (
                      <Badge key={tag} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Key Details */}
            <Card className="border-0 shadow-md mb-6">
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {opp.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Location</p>
                      <p className="text-sm text-gray-600">{opp.location}</p>
                    </div>
                  </div>
                )}

                {opp.remote && (
                  <div className="flex items-start gap-3">
                    <Globe className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Work Type</p>
                      <p className="text-sm text-gray-600">Remote Available</p>
                    </div>
                  </div>
                )}

                {opp.deadline && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Deadline</p>
                      <p className="text-sm text-gray-600">{new Date(opp.deadline).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}

                {opp.salaryMin && opp.salaryMax && (
                  <div className="flex items-start gap-3">
                    <DollarSign className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Salary Range</p>
                      <p className="text-sm text-gray-600">${opp.salaryMin} - ${opp.salaryMax} {opp.currency}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="space-y-3">
              <Button onClick={() => saveOpportunity.mutate({ opportunityId: opp.id })} disabled={saveOpportunity.isPending} variant="outline" className="w-full">
                <Bookmark className="w-4 h-4 mr-2" />
                {saveOpportunity.isPending ? "Saving..." : "Save"}
              </Button>

              {opp.applicationUrl && (
                <Button onClick={() => window.open(opp.applicationUrl || "", "_blank")} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  Apply Now
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              )}

              <Button onClick={() => navigate("/ai-assistant")} variant="outline" className="w-full">
                <Zap className="w-4 h-4 mr-2" />
                Get AI Help
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}