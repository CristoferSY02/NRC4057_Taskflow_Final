const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export interface User {
    id: string;
    name: string;
    email: string;
}

export interface Task {
    _id: string;
    title: string;
    description: string;
    status: "pending" | "completed";
    createdAt: string;
}

async function request<T>(
    endpoint: string,
    options: RequestInit = {},
    token?: string | null
): Promise<T> {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || "Error en la solicitud");
    }

    return data as T;
}

export const api = {
    register: (name: string, email: string, password: string) =>
        request<{ token: string; user: User }>("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        }),

    login: (email: string, password: string) =>
        request<{ token: string; user: User }>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        }),

    getTasks: (token: string) => request<Task[]>("/tasks", {}, token),

    createTask: (
        token: string,
        payload: { title: string; description: string }
    ) =>
        request<Task>(
            "/tasks",
            {
                method: "POST",
                body: JSON.stringify({ ...payload, status: "pending" }),
            },
            token
        ),

    toggleTaskStatus: (
        token: string,
        id: string,
        status: "pending" | "completed"
    ) =>
        request<Task>(
            `/tasks/${id}`,
            {
                method: "PATCH",
                body: JSON.stringify({ status }),
            },
            token
        ),

    deleteTask: (token: string, id: string) =>
        request<{ message: string }>(
            `/tasks/${id}`,
            { method: "DELETE" },
            token
        ),
};