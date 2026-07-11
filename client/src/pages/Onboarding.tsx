import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Leaf, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

type OnboardingStep = 1 | 2 | 3 | 4;

const OPPORTUNITY_TYPES = ["job", "internship", "scholarship", "grant"];
const INTERESTS = ["technology", "finance", "healthcare", "education", "environment", "social-impact"];
const EXPERIENCE_LEVELS = ["student", "entry", "mid", "senior"];
const LANGUAGES = ["English", "Spanish", "French", "German", "Mandarin", "Japanese"];

export default function Onboarding() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const [step, setStep] = useState<OnboardingStep>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateOnboarding = trpc.profile.updateOnboarding.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      navigate("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login");
    }
  }, [isAuthenticated, loading, navigate]);

  // Form state
  const [formData, setFormData] = useState({
    interests: [] as string[],
    opportunityTypes: [] as string[],
    location: "",
    country: "",
    remote: false,
    experienceLevel: "",
    yearsOfExperience: 0,
    education: [] as Array<{ level: string; field: string; institution: string }>,
    skills: [] as string[],
    languages: [] as string[],
    careerGoals: "",
  });

  const [currentEducation, setCurrentEducation] = useState({
    level: "",
    field: "",
    institution: "",
  });

  const [skillInput, setSkillInput] = useState("");

  const handleNext = () => {
    if (step < 4) {
      setStep((step + 1) as OnboardingStep);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep((step - 1) as OnboardingStep);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await updateOnboarding.mutateAsync({
        ...formData,
        experienceLevel: formData.experienceLevel as "student" | "entry" | "mid" | "senior" | undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const toggleOpportunityType = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      opportunityTypes: prev.opportunityTypes.includes(type)
        ? prev.opportunityTypes.filter((t) => t !== type)
        : [...prev.opportunityTypes, type],
    }));
  };

  const toggleLanguage = (lang: string) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang],
    }));
  };

  const addEducation = () => {
    if (currentEducation.level && currentEducation.field && currentEducation.institution) {
      setFormData((prev) => ({
        ...prev,
        education: [...prev.education, currentEducation],
      }));
      setCurrentEducation({ level: "", field: "", institution: "" });
    }
  };

  const addSkill = () => {
    if (skillInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput("");
    }
  };

  const removeEducation = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index),
    }));
  };

  const removeSkill = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Leaf className="w-12 h-12 text-emerald-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Leaf className="w-8 h-8 text-emerald-600" />
            <h1 className="text-3xl font-bold text-gray-900">Let's Get Started</h1>
          </div>
          <p className="text-gray-600">Complete your profile to get better opportunity matches</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-between mb-8">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                  step >= s
                    ? "bg-emerald-600 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {s}
              </div>
              <p className="text-xs text-gray-600 mt-2 text-center">
                {s === 1 && "Interests"}
                {s === 2 && "Location"}
                {s === 3 && "Skills"}
                {s === 4 && "Goals"}
              </p>
            </div>
          ))}
        </div>

        {/* Form Card */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>
              {step === 1 && "What interests you?"}
              {step === 2 && "Where are you located?"}
              {step === 3 && "Tell us about your skills"}
              {step === 4 && "What are your career goals?"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Select your interests and the types of opportunities you're looking for"}
              {step === 2 && "Help us find opportunities that match your location and experience level"}
              {step === 3 && "Share your education, skills, and languages"}
              {step === 4 && "Tell us about your career aspirations"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 1: Interests */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <Label className="text-base font-semibold mb-3 block">Your Interests</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {INTERESTS.map((interest) => (
                      <button
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`p-3 rounded-lg border-2 transition-colors text-left ${
                          formData.interests.includes(interest)
                            ? "border-emerald-600 bg-emerald-50"
                            : "border-gray-200 bg-white hover:border-emerald-300"
                        }`}
                      >
                        <p className="font-medium text-sm capitalize">{interest.replace("-", " ")}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-semibold mb-3 block">Opportunity Types</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {OPPORTUNITY_TYPES.map((type) => (
                      <button
                        key={type}
                        onClick={() => toggleOpportunityType(type)}
                        className={`p-3 rounded-lg border-2 transition-colors text-left ${
                          formData.opportunityTypes.includes(type)
                            ? "border-emerald-600 bg-emerald-50"
                            : "border-gray-200 bg-white hover:border-emerald-300"
                        }`}
                      >
                        <p className="font-medium text-sm capitalize">{type}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Location */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="location">City/Region</Label>
                  <Input
                    id="location"
                    placeholder="e.g., San Francisco, CA"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, location: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    placeholder="e.g., United States"
                    value={formData.country}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, country: e.target.value }))
                    }
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remote"
                    checked={formData.remote}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({ ...prev, remote: checked as boolean }))
                    }
                  />
                  <Label htmlFor="remote" className="font-normal cursor-pointer">
                    I'm open to remote opportunities
                  </Label>
                </div>

                <div>
                  <Label htmlFor="experience">Experience Level</Label>
                  <Select
                    value={formData.experienceLevel}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, experienceLevel: value }))
                    }
                  >
                    <SelectTrigger id="experience">
                      <SelectValue placeholder="Select your experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPERIENCE_LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="years">Years of Experience</Label>
                  <Input
                    id="years"
                    type="number"
                    min="0"
                    max="70"
                    value={formData.yearsOfExperience}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        yearsOfExperience: parseInt(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>
            )}

            {/* Step 3: Skills */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <Label className="text-base font-semibold mb-3 block">Languages</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {LANGUAGES.map((lang) => (
                      <button
                        key={lang}
                        onClick={() => toggleLanguage(lang)}
                        className={`p-2 rounded-lg border transition-colors text-sm ${
                          formData.languages.includes(lang)
                            ? "border-emerald-600 bg-emerald-50"
                            : "border-gray-200 bg-white hover:border-emerald-300"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label htmlFor="skills">Add Skills</Label>
                  <div className="flex gap-2">
                    <Input
                      id="skills"
                      placeholder="e.g., Python, Project Management"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <Button
                      onClick={addSkill}
                      variant="outline"
                      type="button"
                    >
                      Add
                    </Button>
                  </div>
                  {formData.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {formData.skills.map((skill, index) => (
                        <div
                          key={index}
                          className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {skill}
                          <button
                            onClick={() => removeSkill(index)}
                            className="text-emerald-600 hover:text-emerald-800"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <Label className="text-base font-semibold mb-3 block">Education</Label>
                  <div className="space-y-3">
                    <Select
                      value={currentEducation.level}
                      onValueChange={(value) =>
                        setCurrentEducation((prev) => ({ ...prev, level: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Education level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High School">High School</SelectItem>
                        <SelectItem value="Bachelor">Bachelor's Degree</SelectItem>
                        <SelectItem value="Master">Master's Degree</SelectItem>
                        <SelectItem value="PhD">PhD</SelectItem>
                      </SelectContent>
                    </Select>

                    <Input
                      placeholder="Field of study"
                      value={currentEducation.field}
                      onChange={(e) =>
                        setCurrentEducation((prev) => ({ ...prev, field: e.target.value }))
                      }
                    />

                    <Input
                      placeholder="Institution"
                      value={currentEducation.institution}
                      onChange={(e) =>
                        setCurrentEducation((prev) => ({
                          ...prev,
                          institution: e.target.value,
                        }))
                      }
                    />

                    <Button
                      onClick={addEducation}
                      variant="outline"
                      type="button"
                      className="w-full"
                    >
                      Add Education
                    </Button>
                  </div>

                  {formData.education.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {formData.education.map((edu, index) => (
                        <div
                          key={index}
                          className="bg-gray-50 p-3 rounded-lg flex justify-between items-start"
                        >
                          <div className="text-sm">
                            <p className="font-medium">{edu.level}</p>
                            <p className="text-gray-600">{edu.field}</p>
                            <p className="text-gray-500 text-xs">{edu.institution}</p>
                          </div>
                          <button
                            onClick={() => removeEducation(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Goals */}
            {step === 4 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="goals">Career Goals</Label>
                  <Textarea
                    id="goals"
                    placeholder="Tell us about your career aspirations and what you're looking for in your next opportunity..."
                    value={formData.careerGoals}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, careerGoals: e.target.value }))
                    }
                    rows={6}
                  />
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-emerald-900">You're all set!</p>
                      <p className="text-emerald-700 mt-1">
                        Click "Complete" to finish your profile and start discovering opportunities.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            onClick={handlePrev}
            disabled={step === 1}
            variant="outline"
            size="lg"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {step < 4 ? (
            <Button
              onClick={handleNext}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              size="lg"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || updateOnboarding.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              size="lg"
            >
              {isSubmitting ? "Completing..." : "Complete"}
              <CheckCircle2 className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
