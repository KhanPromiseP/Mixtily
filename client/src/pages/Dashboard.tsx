import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Leaf, AlertCircle, CheckCircle2, Zap, TrendingUp } from "lucide-react";
import { toast } from "sonner";

interface MatchedOpportunity {
  id: number;
  title: string;
  organization: string;
  category: string;
  location?: string;
  remote: boolean;
  deadline?: Date;
  matchScore: number;
  reasoning: string;
  missingRequirements: string[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [matchedOpportunities, setMatchedOpportunities] = useState<MatchedOpportunity[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  const opportunitiesQuery = trpc.opportunities.list.useQuery({
    limit: 10,
  });

  const calculateScores = trpc.matching.calculateScores.useMutation({
    onSuccess: () => {
      toast.success("Match scores calculated!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to calculate scores");
    },
  });

  // Calculate matches for available opportunities
  useEffect(() => {
    if (opportunitiesQuery.data && opportunitiesQuery.data.length > 0) {
      calculateMatches();
    }
  }, [opportunitiesQuery.data]);

  const calculateMatches = async () => {
    if (!opportunitiesQuery.data) return;

    setIsCalculating(true);
    try {
      const matches: MatchedOpportunity[] = [];

      for (const opp of opportunitiesQuery.data.slice(0, 5)) {
        try {
          const result = await calculateScores.mutateAsync({
            opportunityId: opp.id,
          });

          matches.push({
            id: opp.id,
            title: opp.title,
            organization: opp.organization,
            category: opp.category,
            location: opp.location || undefined,
            remote: opp.remote || false,
            deadline: opp.deadline || undefined,
            matchScore: result.overallScore,
            reasoning: result.reasoning,
            missingRequirements: result.missingRequirements,
          });
        } catch (error) {
          console.error(`Failed to calculate score for opportunity ${opp.id}:`, error);
        }
      }

      // Sort by match score descending
      matches.sort((a, b) => b.matchScore - a.matchScore);
      setMatchedOpportunities(matches);
    } finally {
      setIsCalculating(false);
    }
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return "text-emerald-600";
    if (score >= 60) return "text-amber-600";
    return "text-red-600";
  };

  const getMatchBgColor = (score: number) => {
    if (score >= 80) return "bg-emerald-50";
    if (score >= 60) return "bg-amber-50";
    return "bg-red-50";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name || "User"}!</h1>
              <p className="text-gray-600 mt-2">Here are your personalized opportunity matches</p>
            </div>
            <Button
              onClick={() => navigate("/discover")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Explore All Opportunities
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Profile Completion</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">85%</p>
                </div>
                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
              </div>
              <Progress value={85} className="mt-4" />
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Saved Opportunities</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">12</p>
                </div>
                <Leaf className="w-12 h-12 text-emerald-600" />
              </div>
              <Button
                variant="link"
                onClick={() => navigate("/saved")}
                className="mt-4 p-0 h-auto text-emerald-600"
              >
                View all →
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Applications</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">3</p>
                </div>
                <TrendingUp className="w-12 h-12 text-emerald-600" />
              </div>
              <p className="text-xs text-gray-500 mt-4">2 pending, 1 accepted</p>
            </CardContent>
          </Card>
        </div>

        {/* Matched Opportunities */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Personalized Matches</h2>
            <Button
              onClick={calculateMatches}
              disabled={isCalculating}
              variant="outline"
              size="sm"
            >
              <Zap className="w-4 h-4 mr-2" />
              {isCalculating ? "Calculating..." : "Recalculate"}
            </Button>
          </div>

          {isCalculating && matchedOpportunities.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-block">
                <Leaf className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
                <p className="text-gray-600">Calculating your matches...</p>
              </div>
            </div>
          )}

          {matchedOpportunities.length === 0 && !isCalculating && (
            <Card className="border-0 shadow-md">
              <CardContent className="pt-12 pb-12 text-center">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No opportunities found. Complete your profile to get better matches!</p>
                <Button
                  onClick={() => navigate("/profile")}
                  className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  Complete Profile
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {matchedOpportunities.map((opp) => (
              <Card
                key={opp.id}
                className={`border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer ${getMatchBgColor(opp.matchScore)}`}
                onClick={() => navigate(`/opportunities/${opp.id}`)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{opp.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{opp.organization}</p>

                          {/* Location & Remote Badge */}
                          <div className="flex items-center gap-2 mt-3">
                            <Badge variant="secondary" className="bg-white">
                              {opp.category}
                            </Badge>
                            {opp.remote && (
                              <Badge variant="secondary" className="bg-white">
                                Remote
                              </Badge>
                            )}
                            {opp.location && (
                              <Badge variant="secondary" className="bg-white">
                                {opp.location}
                              </Badge>
                            )}
                          </div>

                          {/* Why You Match */}
                          <div className="mt-4 p-3 bg-white rounded-lg">
                            <p className="text-sm font-medium text-gray-900">Why you match:</p>
                            <p className="text-sm text-gray-600 mt-1">{opp.reasoning}</p>
                          </div>

                          {/* Missing Requirements */}
                          {opp.missingRequirements.length > 0 && (
                            <div className="mt-3 p-3 bg-white rounded-lg border border-amber-200">
                              <p className="text-sm font-medium text-amber-900">Missing requirements:</p>
                              <ul className="text-sm text-amber-800 mt-1 space-y-1">
                                {opp.missingRequirements.map((req, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-amber-600 mt-0.5">•</span>
                                    <span>{req}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Match Score */}
                        <div className="text-right flex-shrink-0">
                          <div className={`text-4xl font-bold ${getMatchColor(opp.matchScore)}`}>
                            {Math.round(opp.matchScore)}%
                          </div>
                          <p className="text-xs text-gray-600 mt-1">Match Score</p>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/opportunities/${opp.id}`);
                            }}
                            className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white"
                            size="sm"
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* AI Assistant CTA */}
        <Card className="mt-12 border-0 shadow-md bg-gradient-to-r from-emerald-50 to-green-50">
          <CardContent className="pt-8 pb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Need help with your applications?</h3>
                <p className="text-gray-600 mt-2">
                  Our AI assistant can help you write cover letters, tailor your CV, and more.
                </p>
              </div>
              <Button
                onClick={() => navigate("/ai-assistant")}
                className="bg-emerald-600 hover:bg-emerald-700 text-white whitespace-nowrap"
              >
                Get AI Help
                <Zap className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
