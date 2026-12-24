export interface AuthenticatedAdmin {
  id: string;
  username: string;
  name: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

export {};
