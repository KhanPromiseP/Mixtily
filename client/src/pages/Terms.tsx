import { useLocation } from "wouter";
import PublicLayout from "@/components/PublicLayout";

export default function Terms() {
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
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Last updated: January 2026
          </p>

          <div className="mt-8 space-y-8 text-gray-700">
            <section>
              <h2 className="text-xl font-bold text-gray-900">
                1. Acceptance of Terms
              </h2>
              <p className="mt-2">
                By accessing or using Mixtily("the Service"), you agree to be
                bound by these Terms of Service ("Terms"). If you do not agree to
                these Terms, please do not use the Service. These Terms apply to
                all visitors, users, and others who access or use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                2. Description of Service
              </h2>
              <p className="mt-2">
                Mixtily is an AI-powered career discovery platform that
                aggregates opportunities such as jobs, internships, scholarships,
                and grants. We provide matching algorithms, application
                assistance tools, and career insights. The Service may change
                from time to time at our sole discretion.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                3. User Accounts
              </h2>
              <p className="mt-2">
                When you create an account with us, you must provide accurate,
                complete, and current information. Failure to do so constitutes a
                breach of the Terms. You are responsible for safeguarding the
                password that you use to access the Service and for any
                activities or actions under your password.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                4. Intellectual Property
              </h2>
              <p className="mt-2">
                The Service and its original content, features, and functionality
                are and will remain the exclusive property of Mixtily and its
                licensors. The Service is protected by copyright, trademark, and
                other laws. Our trademarks and trade dress may not be used in
                connection with any product or service without our prior written
                consent.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                5. Subscriptions and Payments
              </h2>
              <p className="mt-2">
                Some parts of the Service are billed on a subscription basis. You
                will be billed in advance on a recurring basis. Billing cycles
                are set on a monthly or annual basis. At the end of each billing
                period, your subscription will automatically renew unless you
                cancel it or we cancel it. You may cancel your subscription at
                any time through your account settings.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                6. Limitation of Liability
              </h2>
              <p className="mt-2">
                In no event shall Mixtily, nor its directors, employees,
                partners, agents, suppliers, or affiliates, be liable for any
                indirect, incidental, special, consequential, or punitive
                damages, including without limitation, loss of profits, data,
                use, goodwill, or other intangible losses, resulting from your
                access to or use of or inability to access or use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                7. Termination
              </h2>
              <p className="mt-2">
                We may terminate or suspend your account and bar access to the
                Service immediately, without prior notice or liability, under our
                sole discretion, for any reason whatsoever and without
                limitation, including but not limited to a breach of the Terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">
                8. Changes to Terms
              </h2>
              <p className="mt-2">
                We reserve the right, at our sole discretion, to modify or
                replace these Terms at any time. If a revision is material, we
                will provide at least 30 days' notice prior to any new terms
                taking effect. What constitutes a material change will be
                determined at our sole discretion.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900">9. Contact Us</h2>
              <p className="mt-2">
                If you have any questions about these Terms, please contact us
                at{" "}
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
