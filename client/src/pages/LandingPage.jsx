import {
  ArrowRight,
  Bot,
  CalendarCheck2,
  CheckCircle2,
  Columns3,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Button from '../components/common/Button';
import FeatureCard from '../components/common/FeatureCard';

const KEY_FEATURES = [
  {
    icon: Layers,
    title: 'Structured Workspaces',
    description:
      'Organize projects, milestones, and deliverables inside clean workspaces built for focus.',
    accentClass: 'bg-[#6257E8]/10 text-[#6257E8]',
  },
  {
    icon: Columns3,
    title: 'Interactive Kanban Flow',
    description:
      'Move tasks smoothly across To Do, In Progress, and Completed stages with live persistence.',
    accentClass: 'bg-[#4776E6]/10 text-[#4776E6]',
  },
  {
    icon: TrendingUp,
    title: 'Actionable Analytics',
    description:
      'Monitor completion rates, overdue risks, and weekly output using real project data.',
    accentClass: 'bg-[#16A36A]/10 text-[#16A36A]',
  },
  {
    icon: Bot,
    title: 'AI Task Planning',
    description:
      'Designed for Gemini AI-assisted subtask breakdowns and deadline planning in upcoming phases.',
    accentClass: 'bg-[#5145CD]/10 text-[#5145CD]',
  },
];

/**
 * Light-themed SaaS landing page for TaskPilot AI.
 */
function LandingPage() {
  return (
    <div className="bg-[#F7F8FC]">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24 sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#6257E8]/25 bg-[#6257E8]/8 px-3.5 py-1.5 text-xs font-semibold text-[#6257E8]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Plan Smarter. Work Faster. Achieve More.</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-[#171923] sm:text-5xl">
            Manage projects and tasks with{' '}
            <span className="text-[#6257E8]">clarity and speed</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#737987] sm:text-lg">
            TaskPilot AI brings projects, deadlines, Kanban workflows, team
            collaboration, and AI-ready planning into one clean productivity
            platform.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              to="/register"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              to="/login"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              Login
            </Button>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-[#171923] sm:text-3xl">
            Built for modern product teams
          </h2>
          <p className="mt-2 text-sm text-[#737987] sm:text-base">
            Every core workflow you need to move work from idea to completion.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KEY_FEATURES.map((feature) => (
            <FeatureCard
              key={feature.title}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              accentClass={feature.accentClass}
            />
          ))}
        </div>
      </section>

      {/* Task Management & Project Management Showcase */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Task Management */}
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 shadow-2xs">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#6257E8]/10 text-[#6257E8]">
              <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-[#171923]">
              Focused Task Management
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#737987]">
              Create prioritized tasks with due dates, subtasks, tags, and
              assignees. Filter by status or priority and collaborate directly via
              task comments.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#171923]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                <span>Priority tracking across low, medium, high, and urgent</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                <span>Subtask checklists and automatic completion timestamps</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                <span>Drag-and-drop Kanban board synced with MongoDB</span>
              </li>
            </ul>
          </div>

          {/* Project Management */}
          <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 shadow-2xs">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#4776E6]/10 text-[#4776E6]">
              <FolderKanban className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-[#171923]">
              Streamlined Project Management
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#737987]">
              Group deliverables into structured projects, track progress
              automatically from task completion, and invite teammates securely.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-[#171923]">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                <span>Role-aware project ownership and team membership</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                <span>Real-time activity logs and assignment notifications</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A36A]" aria-hidden="true" />
                <span>Timeline dates and live project completion metrics</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* AI Productivity Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E7E9F0] bg-white p-8 shadow-2xs sm:p-10">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#6257E8]/10 px-3 py-1 text-xs font-semibold text-[#6257E8]">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>AI Productivity Workspace</span>
              </div>
              <h2 className="text-2xl font-bold text-[#171923]">
                Ready for AI-assisted task planning
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#737987]">
                TaskPilot AI includes a dedicated AI Assistant workspace and insight
                cards built to connect with Gemini AI in the upcoming integration
                phase—helping teams turn high-level goals into structured plans.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[#E7E9F0] bg-[#F7F8FC] px-5 py-4">
              <ShieldCheck className="h-5 w-5 text-[#6257E8]" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-semibold text-[#171923]">Secure by design</p>
                <p className="text-xs text-[#737987]">
                  HTTP-only JWT sessions &amp; project access control
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#6257E8]/20 bg-[#6257E8] px-6 py-12 text-center text-white shadow-sm sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Start organizing your next project today
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/85 sm:text-base">
            Create your free TaskPilot AI account and streamline how your team
            plans, tracks, and delivers work.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              to="/register"
              variant="secondary"
              size="lg"
              className="w-full border-white bg-white text-[#6257E8] hover:bg-[#F7F8FC] sm:w-auto"
            >
              Get Started Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              to="/login"
              variant="ghost"
              size="lg"
              className="w-full border border-white/30 text-white hover:bg-white/10 hover:text-white sm:w-auto"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
