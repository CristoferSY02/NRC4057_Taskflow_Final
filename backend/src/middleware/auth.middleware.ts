import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenPayload {
  userId: string;
}

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "Token de autenticación requerido" });
    return;
  }

  const token = authHeader.split(" ")[1];
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: "Falta JWT_SECRET en la configuración" });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ message: "Token inválido o expirado" });
  }
};