import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useEffect, useState } from "react";
import { User, Mail, MapPin, Briefcase, BookOpen, Languages, Target, LogOut } from "lucide-react";
import { toast } from "sonner";

export default function Profile() {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    location: "",
    country: "",
    remote: false,
    experienceLevel: "",
    yearsOfExperience: 0,
    skills: [] as string[],
    languages: [] as string[],
    careerGoals: "",
    bio: "",
  });

  const [skillInput, setSkillInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");

  const profileQuery = trpc.profile.get.useQuery();
  const updateProfile = trpc.profile.update.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      setIsEditing(false);
      profileQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });

  useEffect(() => {
    if (profileQuery.data?.profile) {
      const profile = profileQuery.data.profile;
      setFormData({
        location: profile.location || "",
        country: profile.country || "",
        remote: profile.remote || false,
        experienceLevel: profile.experienceLevel || "",
        yearsOfExperience: profile.yearsOfExperience || 0,
        skills: (profile.skills as string[]) || [],
        languages: (profile.languages as string[]) || [],
        careerGoals: profile.careerGoals || "",
        bio: profile.bio || "",
      });
    }
  }, [profileQuery.data]);

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({
        ...formData,
        experienceLevel: formData.experienceLevel as "student" | "entry" | "mid" | "senior" | undefined,
      });
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()],
      }));
      setSkillInput("");
    }
  };

  const removeSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const addLanguage = () => {
    if (languageInput.trim() && !formData.languages.includes(languageInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        languages: [...prev.languages, languageInput.trim()],
      }));
      setLanguageInput("");
    }
  };

  const removeLanguage = (lang: string) => {
    setFormData((prev) => ({
      ...prev,
      languages: prev.languages.filter((l) => l !== lang),
    }));
  };

  const profileCompletion = profileQuery.data?.profile?.profileCompletionPercentage || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
              <p className="text-gray-600 mt-2">Manage your profile and preferences</p>
            </div>
            <Button
              onClick={logout}
              variant="outline"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Profile Completion */}
        <Card className="border-0 shadow-md mb-8">
          <CardHeader>
            <CardTitle>Profile Completion</CardTitle>
            <CardDescription>Complete your profile to get better opportunity matches</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{profileCompletion}% Complete</span>
                <span className="text-sm text-gray-600">{profileCompletion}/100</span>
              </div>
              <Progress value={profileCompletion} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* User Info */}
        <Card className="border-0 shadow-md mb-8">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <User className="w-4 h-4" />
                  Name
                </Label>
                <Input value={user?.name || ""} disabled className="bg-gray-50" />
              </div>
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4" />
                  Email
                </Label>
                <Input value={user?.email || ""} disabled className="bg-gray-50" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location & Experience */}
        <Card className="border-0 shadow-md mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Location & Experience</CardTitle>
              {!isEditing && (
                <Button onClick={() => setIsEditing(true)} variant="outline" size="sm">
                  Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </Label>
                <Input
                  placeholder="City, Country"
                  value={formData.location}
                  onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
                  disabled={!isEditing}
                  className={!isEditing ? "bg-gray-50" : ""}
                />
              </div>
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4" />
                  Country
                </Label>
                <Input
                  placeholder="Country"
                  value={formData.country}
                  onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
                  disabled={!isEditing}
                  className={!isEditing ? "bg-gray-50" : ""}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4" />
                  Experience Level
                </Label>
                <Select
                  value={formData.experienceLevel}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, experienceLevel: value }))
                  }
                  disabled={!isEditing}
                >
                  <SelectTrigger className={!isEditing ? "bg-gray-50" : ""}>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="entry">Entry Level</SelectItem>
                    <SelectItem value="mid">Mid Level</SelectItem>
                    <SelectItem value="senior">Senior</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4" />
                  Years of Experience
                </Label>
                <Input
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
                  disabled={!isEditing}
                  className={!isEditing ? "bg-gray-50" : ""}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills & Languages */}
        <Card className="border-0 shadow-md mb-8">
          <CardHeader>
            <CardTitle>Skills & Languages</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label className="flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4" />
                Skills
              </Label>
              {isEditing && (
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="Add a skill"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <Button onClick={addSkill} variant="outline">
                    Add
                  </Button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill) => (
                  <Badge
                    key={skill}
                    className="bg-emerald-100 text-emerald-800 cursor-pointer hover:bg-emerald-200"
                    onClick={() => isEditing && removeSkill(skill)}
                  >
                    {skill}
                    {isEditing && <span className="ml-1">×</span>}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-3">
                <Languages className="w-4 h-4" />
                Languages
              </Label>
              {isEditing && (
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="Add a language"
                    value={languageInput}
                    onChange={(e) => setLanguageInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addLanguage();
                      }
                    }}
                  />
                  <Button onClick={addLanguage} variant="outline">
                    Add
                  </Button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {formData.languages.map((lang) => (
                  <Badge
                    key={lang}
                    className="bg-blue-100 text-blue-800 cursor-pointer hover:bg-blue-200"
                    onClick={() => isEditing && removeLanguage(lang)}
                  >
                    {lang}
                    {isEditing && <span className="ml-1">×</span>}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Career Goals & Bio */}
        <Card className="border-0 shadow-md mb-8">
          <CardHeader>
            <CardTitle>About You</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4" />
                Career Goals
              </Label>
              <Textarea
                placeholder="Tell us about your career aspirations..."
                value={formData.careerGoals}
                onChange={(e) => setFormData((prev) => ({ ...prev, careerGoals: e.target.value }))}
                disabled={!isEditing}
                className={!isEditing ? "bg-gray-50" : ""}
                rows={4}
              />
            </div>

            <div>
              <Label className="flex items-center gap-2 mb-2">
                <User className="w-4 h-4" />
                Bio
              </Label>
              <Textarea
                placeholder="Tell us about yourself..."
                value={formData.bio}
                onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                disabled={!isEditing}
                className={!isEditing ? "bg-gray-50" : ""}
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex gap-4">
            <Button
              onClick={handleSave}
              disabled={updateProfile.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1"
            >
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              onClick={() => setIsEditing(false)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
