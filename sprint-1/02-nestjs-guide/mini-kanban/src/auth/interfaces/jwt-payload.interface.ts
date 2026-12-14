export interface JwtPayload {
  sub: string; // Geralmente o ID do usuário (padrão JWT)
  email: string;
  role?: string;
  iat?: number; // Timestamp de emissão do token
  exp?: number; // Timestamp de expiração do token
}
