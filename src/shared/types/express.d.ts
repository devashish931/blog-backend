declare namespace Express {
  interface Request {
    userId?: string;
    role?: string;
    jwtData?: { jti: string; exp: number };
  }
}
