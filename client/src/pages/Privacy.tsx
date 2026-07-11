import { useLocation } from "wouter";
import PublicLayout from "@/components/PublicLayout";

export default function Privacy() {
  const [, navigate] = useLocation();

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm lg:p-12">
          <button
            onClick={() => navigate("/")}
            className="mb-6 text-sm font-medium text-emerald-600 hover:text-emerald-700"
          >
            ← Back to Home
          </button>
          <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Last updated: January 2026
          </p>

          <div className="mt-8 space-y-8 text-gray-700">
            <section>
              <h2 className="text-xl font-bold text-gray-900">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                We collect information you provide directly to us, such as when
                you create an account, update your profile, or contact us for
                support. This includes your name, email address, phone number,
                resume data, career preferences, and any other information you
                choose to provide.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                2. How We Use Your Information
              </h2>
              <p className="mt-2">
                We use the information we collect to provide, maintain, and
                improve the Service, including to personalize your experience,
                match you with relevant opportunities, communicate with you
                about your account, and provide customer support. We may also use
                your information to send you marketing communications, which you
                can opt out of at any time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                3. Information Sharing
              </h2>
              <p className="mt-2">
                We do not sell, trade, or otherwise transfer your personal
                information to third parties without your consent, except as
                described in this Privacy Policy. We may share your information
                with trusted service providers who assist us in operating the
                Service, conducting our business, or servicing you, as long as
                those parties agree to keep this information confidential.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">Data Security</h2>
              <p className="mt-2">
                We implement a variety of security measures to maintain the
                safety of your personal information. All sensitive information is
                encrypted using industry-standard SSL/TLS encryption. However, no
                method of transmission over the Internet or method of electronic
                storage is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">Cookies</h2>
              <p className="mt-2">
                We use cookies and similar tracking technologies to track the
                activity on our Service and hold certain information. Cookies are
                files with a small amount of data which may include an anonymous
                unique identifier. You can instruct your browser to refuse all
                cookies or to indicate when a cookie is being sent.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                Your Data Rights
              </h2>
              <p className="mt-2">
                Depending on your location, you may have certain rights regarding
                your personal information, including the right to access,
                correct, or delete your data. To exercise these rights, please
                contact us or use the data export/delete features in your account
                settings.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                Children's Privacy
              </h2>
              <p className="mt-2">
                The Service is not intended for use by children under the age of
                13. We do not knowingly collect personal information from children
                under 13. If we become aware that we have collected personal
                information from a child under 13, we will take steps to delete
                that information.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                Changes to This Policy
              </h2>
              <p className="mt-2">
                We may update our Privacy Policy from time to time. We will
                notify you of any changes by posting the new Privacy Policy on
                this page and updating the "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">Contact Us</h2>
              <p className="mt-2">
                If you have any questions about this Privacy Policy, please
                contact us at{" "}
                <button
                  onClick={() => navigate("/contact")}
                  className="text-emerald-600 hover:underline"
                >
                  contact@tunity.ai
                </button>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
