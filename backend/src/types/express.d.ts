import "express";

declare global {
  namespace Express {
    interface UserPayload {
      id: string;
      role: string;
      email?: string;
      username?: string;
      tokenVersion?: number;
    }

    interface Request {
      user?: UserPayload;
      requestId?: string;
    }
  }
}

export {};
