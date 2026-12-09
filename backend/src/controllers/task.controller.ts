import { Request, Response } from "express";
import { isValidObjectId } from "mongoose";
import { Task, TaskStatus } from "../models/Task";

export const getTasks = async (req: Request, res: Response): Promise<void> => {
    try {
        const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        console.error("Error al obtener tareas:", error);
        res.status(500).json({ message: "Error al obtener las tareas" });
    }
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, status } = req.body as {
            title?: string;
            description?: string;
            status?: TaskStatus;
        };

        if (!title || !title.trim()) {
            res.status(400).json({ message: "El título de la tarea es obligatorio" });
            return;
        }

        const validStatus: TaskStatus =
            status === "completed" || status === "pending" ? status : "pending";

        const task = await Task.create({
            title: title.trim(),
            description: (description || "").trim(),
            status: validStatus,
            userId: req.userId,
        });

        res.status(201).json(task);
    } catch (error) {
        console.error("Error al crear tarea:", error);
        res.status(500).json({ message: "Error al crear la tarea" });
    }
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            res.status(400).json({ message: "ID de tarea inválido" });
            return;
        }

        const { title, description, status } = req.body as {
            title?: string;
            description?: string;
            status?: TaskStatus;
        };

        const updates: Partial<{ title: string; description: string; status: TaskStatus }> = {};
        if (typeof title === "string") {
            if (!title.trim()) {
                res.status(400).json({ message: "El título no puede quedar vacío" });
                return;
            }
            updates.title = title.trim();
        }
        if (typeof description === "string") {
            updates.description = description.trim();
        }
        if (status === "pending" || status === "completed") {
            updates.status = status;
        }

        const task = await Task.findOneAndUpdate(
            { _id: id, userId: req.userId },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!task) {
            res.status(404).json({ message: "Tarea no encontrada" });
            return;
        }

        res.json(task);
    } catch (error) {
        console.error("Error al actualizar tarea:", error);
        res.status(500).json({ message: "Error al actualizar la tarea" });
    }
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            res.status(400).json({ message: "ID de tarea inválido" });
            return;
        }

        const deleted = await Task.findOneAndDelete({ _id: id, userId: req.userId });
        if (!deleted) {
            res.status(404).json({ message: "Tarea no encontrada" });
            return;
        }

        res.json({ message: "Tarea eliminada correctamente" });
    } catch (error) {
        console.error("Error al eliminar tarea:", error);
        res.status(500).json({ message: "Error al eliminar la tarea" });
    }
};