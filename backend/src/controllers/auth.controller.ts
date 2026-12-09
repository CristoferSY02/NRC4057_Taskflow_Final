import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const createToken = (userId: string): string => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("Falta JWT_SECRET en las variables de entorno");
    }
    return jwt.sign({ userId }, secret, { expiresIn: "7d" });
};

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, password } = req.body as {
            name?: string;
            email?: string;
            password?: string;
        };

        if (!name || name.trim().length < 2) {
            res.status(400).json({ message: "El nombre debe tener al menos 2 caracteres" });
            return;
        }
        if (!email || !emailRegex.test(email)) {
            res.status(400).json({ message: "Ingresa un correo electrónico válido" });
            return;
        }
        if (!password || password.length < 6) {
            res.status(400).json({ message: "La contraseña debe tener al menos 6 caracteres" });
            return;
        }

        const normalizedEmail = email.toLowerCase().trim();
        const exists = await User.findOne({ email: normalizedEmail });
        if (exists) {
            res.status(409).json({ message: "El correo electrónico ya está registrado" });
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        const token = createToken(user.id);
        res.status(201).json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Error en register:", error);
        res.status(500).json({ message: "Error interno al registrar el usuario" });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body as { email?: string; password?: string };

        if (!email || !password) {
            res.status(400).json({ message: "Debes ingresar correo y contraseña" });
            return;
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            res.status(401).json({ message: "Credenciales inválidas" });
            return;
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            res.status(401).json({ message: "Credenciales inválidas" });
            return;
        }

        const token = createToken(user.id);
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ message: "Error interno al iniciar sesión" });
    }
};