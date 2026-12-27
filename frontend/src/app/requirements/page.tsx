
"use client";

import { useMemo, useState,useEffect } from "react";

type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type Status = "DRAFT" | "READY";

type Requirement = {
  id: string;
  title: string;
description: string | null;
  priority: Priority;
  status: Status;
  createdAt: string;
};
type Project = {
  id: string;
  name: string;
};

// const initialRequirements: Requirement[] = [
//   {
//     id: "REQ-001",
//     title: "User Authentication",
//     description: "Users should be able to register and securely log in.",
//     priority: "CRITICAL",
//     status: "READY",
//     createdAt: "2026-12-26",
//   },
//   {
//     id: "REQ-002",
//     title: "Project Management",
//     description: "Admin should be able to create and manage projects.",
//     priority: "HIGH",
//     status: "READY",
//     createdAt: "2026-12-26",
//   },
//   {
//     id: "REQ-003",
//     title: "AI Test Case Generation",
//     description: "Generate test cases automatically from requirements.",
//     priority: "HIGH",
//     status: "DRAFT",
//     createdAt: "2026-12-27",
//   },
//   {
//     id: "REQ-004",
//     title: "Bug Tracking",
//     description: "Track, assign and manage software defects.",
//     priority: "MEDIUM",
//     status: "DRAFT",
//     createdAt: "2026-12-27",
//   },
// ];

const priorityStyles: Record<Priority, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-50 text-blue-700",
  HIGH: "bg-orange-50 text-orange-700",
  CRITICAL: "bg-red-50 text-red-700",
};

export default function RequirementsPage() {
const [requirements, setRequirements] = useState<Requirement[]>([]);

const [toast, setToast] = useState({
  show: false,
  message: "",
  type: "success",
});

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

    const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM" as Priority,
    status: "DRAFT" as Status,
  });

  const filteredRequirements = useMemo(() => {
    return requirements.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" || item.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [requirements, search, statusFilter, priorityFilter]);

  const stats = [
    {
      label: "Total Requirements",
      value: requirements.length,
      icon: "▤",
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Ready",
      value: requirements.filter((r) => r.status === "READY").length,
      icon: "✓",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Draft",
      value: requirements.filter((r) => r.status === "DRAFT").length,
      icon: "◷",
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "High Priority",
      value: requirements.filter(
        (r) => r.priority === "HIGH" || r.priority === "CRITICAL"
      ).length,
      icon: "⚑",
      color: "bg-red-50 text-red-600",
    },
  ];

  function openCreateModal() {
    setEditingId(null);
    setForm({
      title: "",
      description: "",
      priority: "MEDIUM",
      status: "DRAFT",
    });
    setShowModal(true);
  }

  function openEditModal(item: Requirement) {
    setEditingId(item.id);
    setForm({
      title: item.title,
     description: item.description || "",
      priority: item.priority,
      status: item.status,
    });
    setShowModal(true);
  }

async function handleSave() {
  if (!form.title.trim()) return;

  if (!selectedProjectId) {
    alert("Please select a project");
    return;
  }

  try {
    const token = localStorage.getItem("testforge_token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const isEditing = Boolean(editingId);

    const url = isEditing
      ? `${process.env.NEXT_PUBLIC_API_URL}/api/projects/${selectedProjectId}/requirements/${editingId}`
      : `${process.env.NEXT_PUBLIC_API_URL}/api/projects/${selectedProjectId}/requirements`;

    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: form.title.trim(),
        description: form.description,
        priority: form.priority,
        status: form.status,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to save requirement");
    }

    if (isEditing) {
      setRequirements((previous) =>
        previous.map((item) =>
          item.id === editingId ? result.data : item
        )
      );
    } else {
      setRequirements((previous) => [result.data, ...previous]);
    }

  setShowModal(false);

showToast(
  isEditing
    ? "Requirement updated successfully!"
    : "Requirement created successfully!"
);
  } catch (error) {
    alert(
      error instanceof Error
        ? error.message
        : "Something went wrong"
    );
  }
}

function showToast(message: string) {
  setToast({
    show: true,
    message,
    type: "success",
  });

  setTimeout(() => {
    setToast({
      show: false,
      message: "",
      type: "success",
    });
  }, 3000);
}

async function handleDelete(id: string) {
  if (!selectedProjectId) return;

  if (!window.confirm("Are you sure you want to delete this requirement?")) {
    return;
  }

  try {
    const token = localStorage.getItem("testforge_token");

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/projects/${selectedProjectId}/requirements/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to delete requirement");
    }

    setRequirements((previous) =>
      previous.filter((item) => item.id !== id)
    );

    showToast("Requirement deleted successfully!");
  } catch (error) {
    console.error("Delete requirement error:", error);

    alert(
      error instanceof Error
        ? error.message
        : "Something went wrong while deleting"
    );
  }
}


  function handleLogout() {
    localStorage.removeItem("testforge_token");
    localStorage.removeItem("testforge_user");
    window.location.href = "/login";
  }

const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);

useEffect(() => {
  try {
    const storedUser = localStorage.getItem("testforge_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  } catch {
    setUser(null);
  }
}, []);

useEffect(() => {
  async function fetchProjects() {
    try {
      setProjectsLoading(true);
      setProjectsError("");

      const token = localStorage.getItem("testforge_token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/projects`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch projects");
      }

      const projectList: Project[] = result.data;

      setProjects(projectList);

      if (projectList.length > 0) {
        setSelectedProjectId(projectList[0].id);
      }
    } catch (error) {
      setProjectsError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setProjectsLoading(false);
    }
  }

  fetchProjects();
}, []);


useEffect(() => {
  async function fetchRequirements() {
    if (!selectedProjectId) return;

    try {
      const token = localStorage.getItem("testforge_token");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/projects/${selectedProjectId}/requirements`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch requirements");
      }

      setRequirements(result.data);
    } catch (error) {
      console.error("Requirements fetch error:", error);
    }
  }

  fetchRequirements();
}, [selectedProjectId]);

const initials = user?.name
  ? user.name.trim().split(/\s+/).map((part) => part[0]).join("").toUpperCase().slice(0, 2)
  : "U";

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-800 md:flex">

        {toast.show && (
  <div className="fixed right-5 top-5 z-[100] animate-in slide-in-from-right duration-300">
    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-5 py-4 shadow-xl">
      <span className="text-xl text-emerald-600">✓</span>

      <div>
        <p className="text-sm font-semibold text-slate-900">
          Success!
        </p>

        <p className="text-xs text-slate-500">
          {toast.message}
        </p>
      </div>
    </div>
  </div>
)}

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
            ["▦", "Dashboard", "/"],
            ["◫", "Projects", "/projects"],
            ["▤", "Requirements", "/requirements"],
            ["✓", "Test Cases", "/test-cases"],
            ["⚡", "AI Generator", "/ai-generator"],
            ["⚑", "Bug Reports", "/bugs"],
          ].map(([icon, label, href]) => (
            <a
              key={label}
              href={href}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                label === "Requirements"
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
            href="/settings"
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
            <h2 className="text-xl font-bold text-slate-900">Requirements</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage and track your project requirements.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 font-bold text-violet-700">
              {initials}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-slate-500">
                {user?.email || ""}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="space-y-7 p-5 md:p-9">

          {/* Page Introduction */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-violet-600">
                PROJECT WORKSPACE
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
                All Requirements
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Organize, prioritize and manage your software requirements.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
            >
              + Add Requirement
            </button>
          </section>

                    {/* Project Selection */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Project
            </label>

            {projectsLoading ? (
              <p className="text-sm text-slate-500">Loading projects...</p>
            ) : projectsError ? (
              <p className="text-sm text-red-600">{projectsError}</p>
            ) : projects.length === 0 ? (
              <p className="text-sm text-slate-500">
                No projects found. Please create a project first.
              </p>
            ) : (
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 sm:max-w-md"
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            )}
          </section>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${stat.color}`}>
                    {stat.icon}
                  </span>
                </div>
                <h3 className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </h3>
                <p className="mt-2 text-xs text-slate-400">
                  Current project statistics
                </p>
              </div>
            ))}
          </section>

          {/* Requirements Table */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between md:p-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Requirement List
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {filteredRequirements.length} requirements found
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search requirements..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:w-56"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                >
                  <option value="ALL">All Status</option>
                  <option value="READY">Ready</option>
                  <option value="DRAFT">Draft</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                >
                  <option value="ALL">All Priority</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Requirement</th>
                    <th className="px-6 py-4 font-semibold">Priority</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Created</th>
                    <th className="px-6 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRequirements.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50">
                      <td className="px-6 py-5">
                       <p className="text-xs font-semibold text-violet-600">
  REQ-{item.id.slice(0, 8).toUpperCase()}
</p>
                        <p className="mt-1 font-semibold text-slate-800">{item.title}</p>
                        <p className="mt-1 max-w-md text-xs text-slate-500">{item.description}</p>
                      </td>

                      <td className="px-6 py-5">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[item.priority]}`}>
                          {item.priority}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          item.status === "READY"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500">
                   {new Date(item.createdAt).toISOString().slice(0, 10)}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(item)}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredRequirements.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-sm text-slate-500">
                        No requirements found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredRequirements.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
           <p className="text-xs font-semibold text-violet-600">
  REQ-{item.id.slice(0, 8).toUpperCase()}
</p>
                      <h4 className="mt-1 font-semibold text-slate-800">{item.title}</h4>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[item.priority]}`}>
                      {item.priority}
                    </span>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      item.status === "READY"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}>
                      {item.status}
                    </span>
                    <span className="text-xs text-slate-400">
                    {new Date(item.createdAt).toISOString().slice(0, 10)}
                    </span>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => openEditModal(item)}
                      className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="flex-1 rounded-lg border border-red-100 py-2 text-xs font-semibold text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {filteredRequirements.length === 0 && (
                <p className="py-10 text-center text-sm text-slate-500">
                  No requirements found.
                </p>
              )}
            </div>
          </section>

          <footer className="pb-4 text-center text-xs text-slate-400">
            © 2026 TestForge AI. Built for better software quality.
          </footer>
        </div>
      </main>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                  Requirement Management
                </p>
                <h3 className="mt-2 text-xl font-bold text-slate-900">
                  {editingId ? "Edit Requirement" : "Add New Requirement"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the details of your software requirement.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Requirement Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. User Login Authentication"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what the system should do..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="READY">Ready</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!form.title.trim()}
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editingId ? "Save Changes" : "Create Requirement"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


