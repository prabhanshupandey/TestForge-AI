
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Project = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  members: {
    id: string;
    role: string;
  }[];
};

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function Home() {
  const router = useRouter();
const [projects, setProjects] = useState<Project[]>([]);
const [projectsLoading, setProjectsLoading] = useState(true);
const [projectsError, setProjectsError] = useState("");

const [user, setUser] = useState<User | null>(null);
const [checkingAuth, setCheckingAuth] = useState(true);
const [authError, setAuthError] = useState("");

useEffect(() => {
  const verifyToken = async () => {
    const token = localStorage.getItem("testforge_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("testforge_token");
        localStorage.removeItem("testforge_user");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to verify authentication");
      }

      const data = await response.json();

      if (!data.success || !data.user?.id || !data.user?.name || !data.user?.email) {
        localStorage.removeItem("testforge_token");
        localStorage.removeItem("testforge_user");
        router.replace("/login");
        return;
      }

  setUser(data.user);
localStorage.setItem("testforge_user", JSON.stringify(data.user));

// Fetch logged-in user's projects
try {
  const projectsResponse = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/projects`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!projectsResponse.ok) {
    throw new Error("Unable to fetch projects");
  }

  const projectsData = await projectsResponse.json();

  if (!projectsData.success || !Array.isArray(projectsData.data)) {
    throw new Error("Invalid projects response");
  }

  setProjects(projectsData.data);
} catch (error) {
  console.error("Projects fetch error:", error);
  setProjectsError("Unable to load projects. Please try again.");
} finally {
  setProjectsLoading(false);
  setCheckingAuth(false);
}

    } catch (error) {
      console.error("Authentication error:", error);
      setAuthError("Unable to connect to server. Please try again.");
      setCheckingAuth(false);
    }
  };

  verifyToken();
}, [router]);

  function handleLogout() {
    localStorage.removeItem("testforge_token");
    localStorage.removeItem("testforge_user");
    router.replace("/login");
  }

  if (authError) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
      <div className="text-center">
        <p className="text-sm font-medium text-red-600">
          {authError}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

  if (checkingAuth || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f8fc]">
        <p className="text-sm font-medium text-slate-500">
          Checking authentication...
        </p>
      </div>
    );
  }

 const initials = user.name
  .split(" ")
  .filter(Boolean)
  .map((part) => part[0])
  .join("")
  .slice(0, 2)
  .toUpperCase();
const stats = [
  {
    label: "Total Projects",
    value: String(projects.length),
    change: "Live from database",
    icon: "◫",
  },
  {
    label: "Requirements",
    value: "—",
    change: "Coming soon",
    icon: "▤",
  },
  {
    label: "Test Cases",
    value: "—",
    change: "Coming soon",
    icon: "✓",
  },
  {
    label: "Bugs Reported",
    value: "—",
    change: "Coming soon",
    icon: "⚑",
  },
];

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800 md:flex">

      {/* Sidebar */}
      <aside className="w-full border-r border-slate-200 bg-[#111827] text-white md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col">

        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-bold">
            T
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-wide">TestForge AI</h1>
            <p className="text-xs text-slate-400">Quality Engineering</p>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-4 md:flex-1 md:flex-col">

          <p className="hidden px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-slate-500 md:block">
            Workspace
          </p>

          {[
            ["▦", "Dashboard"],
            ["◫", "Projects"],
            ["▤", "Requirements"],
            ["✓", "Test Cases"],
            ["⚡", "AI Generator"],
            ["⚑", "Bug Reports"],
          ].map(([icon, label], index) => (
            <a
              key={label}
              href="#"
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                index === 0
                  ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30"
                  : "text-slate-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="text-lg">{icon}</span>
              {label}
            </a>
          ))}

          <p className="hidden px-3 pb-2 pt-6 text-xs font-semibold uppercase tracking-widest text-slate-500 md:block">
            Settings
          </p>

          <a
            href="#"
            className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <span className="text-lg">⚙</span>
            Settings
          </a>
        </nav>

        <div className="hidden border-t border-white/10 p-5 md:block">
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm font-semibold">TestForge AI Pro</p>
            <p className="mt-1 text-xs text-slate-400">
              AI-powered testing workspace
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 md:ml-64">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-9">

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Welcome back! Here's your testing overview.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
              ◷ Today
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">
              {initials}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">
                {user.email}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Logout
            </button>

          </div>
        </header>

        <div className="space-y-8 p-5 md:p-9">

          {/* Welcome */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-700 to-indigo-600 p-7 text-white shadow-lg shadow-violet-200 md:p-9">

            <div className="relative z-10 max-w-xl">
              <p className="text-sm font-medium text-violet-200">
                YOUR QUALITY WORKSPACE
              </p>

              <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                Welcome, {user.name}!
              </h2>

              <p className="mt-3 text-sm leading-6 text-violet-100">
                Manage projects, organize requirements and streamline your software testing workflow.
              </p>

              <button className="mt-6 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50">
                + Create New Project
              </button>
            </div>

            <div className="pointer-events-none absolute -right-12 -top-24 h-80 w-80 rounded-full border-[35px] border-white/10" />

            <div className="pointer-events-none absolute -bottom-36 right-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
          </section>

          {/* Statistics */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Overview
              </h3>
              <span className="text-xs text-slate-500">
                Workspace statistics
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                      {stat.label}
                    </p>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl text-violet-600">
                      {stat.icon}
                    </span>
                  </div>

                  <h3 className="mt-4 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.change}
                  </p>
                </div>
              ))}

            </div>
          </section>

          {/* Projects */}
  
          {/* Projects */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Recent Projects
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your projects from the database.
                </p>
              </div>

              <button className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                View All →
              </button>
            </div>

            <div className="space-y-5">

              {projectsLoading && (
                <p className="py-6 text-center text-sm text-slate-500">
                  Loading projects...
                </p>
              )}

              {!projectsLoading && projectsError && (
                <p className="py-6 text-center text-sm text-red-600">
                  {projectsError}
                </p>
              )}

              {!projectsLoading && !projectsError && projects.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-500">
                  No projects found. Create your first project!
                </p>
              )}

              {!projectsLoading && !projectsError && projects.map((project) => (
                <div
                  key={project.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500 text-sm font-bold text-white">
                    {project.name.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-800">
                      {project.name}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {project.description || "No description provided"}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span>
                        Team: {project.members?.length ?? 0} members
                      </span>

                      <span>
                        Created: {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                    {project.members?.find(
                      (member) => member.role === "ADMIN"
                    )?.role || "Member"}
                  </span>
                </div>
              ))}

            </div>
          </section>


          <footer className="pb-4 text-center text-xs text-slate-400">
            © 2026 TestForge AI. Built for better software quality.
          </footer>

        </div>
      </main>
    </div>
  );
}
