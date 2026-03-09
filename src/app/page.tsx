import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white">
      {/* Navigation */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <span className="text-2xl font-bold text-indigo-600">MathFlow</span>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-gray-600 hover:text-indigo-600 transition-colors">
            Login
          </Link>
          <Link
            href="/signup"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-900 leading-tight">
            Master Math with{' '}
            <span className="text-indigo-600">AI-Powered</span> Learning
          </h1>
          <p className="mt-6 text-xl text-gray-600">
            Research-backed spaced repetition, interleaved practice, and AI-generated
            explanations to help you truly understand mathematics.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/signup"
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              Start Learning Free
            </Link>
            <Link
              href="/topics"
              className="text-indigo-600 px-8 py-3 rounded-lg text-lg font-medium hover:bg-indigo-50 transition-colors"
            >
              Browse Topics
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon="🧠"
            title="Spaced Repetition"
            description="SM-2 algorithm adapted for math learning ensures optimal review timing for long-term retention."
          />
          <FeatureCard
            icon="🔀"
            title="Interleaved Practice"
            description="Mix problems from related topics to build stronger connections and deeper understanding."
          />
          <FeatureCard
            icon="🤖"
            title="AI-Powered"
            description="Get personalized explanations, concept summaries, and practice problems tailored to your level."
          />
          <FeatureCard
            icon="📊"
            title="Progress Tracking"
            description="Detailed analytics show your strengths, weaknesses, and learning velocity across all topics."
          />
          <FeatureCard
            icon="💡"
            title="Smart Hints"
            description="4-level hint system guides you from strategy hints to partial solutions when you&apos;re stuck."
          />
          <FeatureCard
            icon="🏆"
            title="Mastery System"
            description="Prove your understanding with mastery assessments and track your journey to expertise."
          />
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mt-2 text-gray-600 text-sm">{description}</p>
    </div>
  );
}
