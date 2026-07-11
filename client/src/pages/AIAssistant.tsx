import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { useEffect, useRef, useState } from "react";
import { Send, Leaf, MessageCircle, FileText, Zap, HelpCircle } from "lucide-react";
import { toast } from "sonner";

type MessageType = "general" | "cover_letter" | "cv_tailoring" | "qa" | "explanation" | "eligibility";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  messageType: MessageType;
  timestamp: Date;
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [selectedType, setSelectedType] = useState<MessageType>("general");
  const [opportunityId, setOpportunityId] = useState<number | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMessage = trpc.aiChat.sendMessage.useMutation({
    onSuccess: () => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: "I'm the AI assistant. This feature is coming soon!",
          messageType: selectedType,
          timestamp: new Date(),
        },
      ]);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send message");
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      messageType: selectedType,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    // Send to AI
    sendMessage.mutate({
      content: inputValue,
      messageType: selectedType,
      opportunityId,
    });
  };

  const messageTypeDescriptions: Record<MessageType, string> = {
    general: "General questions about opportunities",
    cover_letter: "Generate a cover letter",
    cv_tailoring: "Tailor your CV for this opportunity",
    qa: "Answer application questions",
    explanation: "Explain an opportunity in detail",
    eligibility: "Check your eligibility",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center gap-3 mb-2">
            <Zap className="w-8 h-8 text-emerald-600" />
            <h1 className="text-3xl font-bold text-gray-900">AI Application Assistant</h1>
          </div>
          <p className="text-gray-600">Get help with cover letters, CV tailoring, and more</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Quick Actions */}
        {messages.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Card
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedType("cover_letter")}
            >
              <CardContent className="pt-6">
                <FileText className="w-8 h-8 text-emerald-600 mb-3" />
                <h3 className="font-semibold text-gray-900">Generate Cover Letter</h3>
                <p className="text-sm text-gray-600 mt-2">Create a personalized cover letter for any opportunity</p>
              </CardContent>
            </Card>

            <Card
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedType("cv_tailoring")}
            >
              <CardContent className="pt-6">
                <FileText className="w-8 h-8 text-emerald-600 mb-3" />
                <h3 className="font-semibold text-gray-900">Tailor Your CV</h3>
                <p className="text-sm text-gray-600 mt-2">Customize your CV to match job requirements</p>
              </CardContent>
            </Card>

            <Card
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedType("qa")}
            >
              <CardContent className="pt-6">
                <HelpCircle className="w-8 h-8 text-emerald-600 mb-3" />
                <h3 className="font-semibold text-gray-900">Answer Questions</h3>
                <p className="text-sm text-gray-600 mt-2">Get help answering application questions</p>
              </CardContent>
            </Card>

            <Card
              className="border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setSelectedType("eligibility")}
            >
              <CardContent className="pt-6">
                <Zap className="w-8 h-8 text-emerald-600 mb-3" />
                <h3 className="font-semibold text-gray-900">Check Eligibility</h3>
                <p className="text-sm text-gray-600 mt-2">Understand if you meet the requirements</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Chat Interface */}
        <Card className="border-0 shadow-lg flex flex-col h-96">
          {/* Chat Header */}
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-600" />
                <CardTitle>Chat</CardTitle>
              </div>
              <Select value={selectedType} onValueChange={(value) => setSelectedType(value as MessageType)}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="cover_letter">Cover Letter</SelectItem>
                  <SelectItem value="cv_tailoring">CV Tailoring</SelectItem>
                  <SelectItem value="qa">Answer Questions</SelectItem>
                  <SelectItem value="explanation">Explanation</SelectItem>
                  <SelectItem value="eligibility">Eligibility</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-gray-500 mt-2">{messageTypeDescriptions[selectedType]}</p>
          </CardHeader>

          {/* Messages */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <Leaf className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Start a conversation by typing a message below</p>
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    msg.role === "user"
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.role === "user" ? "text-emerald-100" : "text-gray-500"}`}>
                    {msg.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}

            {sendMessage.isPending && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-lg">
                  <p className="text-sm">Thinking...</p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </CardContent>

          {/* Input */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={sendMessage.isPending}
              />
              <Button
                onClick={handleSendMessage}
                disabled={sendMessage.isPending || !inputValue.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Info Box */}
        <Card className="mt-8 border-0 shadow-md bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <HelpCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium">💡 Pro Tip:</p>
                <p className="mt-1">
                  For the best results, provide context about the opportunity you're applying for. You can paste job descriptions, requirements, or questions here.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
