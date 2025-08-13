import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";

type UserRole = "CTO" | "MANAGER" | "EXECUTOR" | "AUDITOR";

export const requireRole = (roles: UserRole | UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const userRole = req.user.role as UserRole;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    next();
  };
};

export const canAccessTask = async (
  userId: string,
  userRole: UserRole,
  taskCreatorId: string,
  taskAssigneeId?: string | null
): Promise<boolean> => {
  // CTO can access all tasks
  if (userRole === "CTO") return true;

  // Auditors can view tasks but with read-only access
  if (userRole === "AUDITOR") return true;

  // Task creator and assignee can access their tasks
  if (userId === taskCreatorId || userId === taskAssigneeId) return true;

  // Managers can access tasks they created or assigned to their subordinates
  if (userRole === "MANAGER") {
    // This would need additional logic to check if the assignee is a subordinate
    return userId === taskCreatorId;
  }

  return false;
};
