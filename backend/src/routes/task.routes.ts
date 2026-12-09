import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
} from "../controllers/task.controller";

const router = Router();

router.use(requireAuth);
router.get("/", getTasks);
router.post("/", createTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;