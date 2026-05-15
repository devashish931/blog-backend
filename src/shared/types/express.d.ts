declare namespace Express {
  interface Request {
    userId?: string;
    jwtData?: { jti: string; exp: number };
  }
}
