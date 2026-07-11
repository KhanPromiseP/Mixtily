import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Leaf, Mail, Phone, MapPin } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";

export default function Contact() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  return (
    <PublicLayout>
      <section className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-5xl font-bold text-gray-900 mb-6 text-center">Contact Us</h1>
        <p className="text-xl text-gray-600 mb-12 text-center">
          Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="text-center">
            <Mail className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900">Email</h3>
            <p className="text-gray-600">contact@tunity.ai</p>
          </div>
          <div className="text-center">
            <Phone className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900">Phone</h3>
            <p className="text-gray-600">+1 (555) 123-4567</p>
          </div>
          <div className="text-center">
            <MapPin className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900">Location</h3>
            <p className="text-gray-600">San Francisco, CA</p>
          </div>
        </div>

        <form className="bg-white rounded-lg shadow-md p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <Input placeholder="Your name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <Input type="email" placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
            <Input placeholder="How can we help?" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
            <Textarea placeholder="Your message..." rows={5} />
          </div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">Send Message</Button>
        </form>
      </section>
    </PublicLayout>
  );
}
