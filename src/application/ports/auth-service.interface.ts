export enum TokenType {
    ACCESS_TOKEN = "access_token",
    REFRESH_TOKEN = "refresh_token",
}

export interface JWTPayload {
    id: string,
    role: string,
    type?: TokenType,
    jwtid: string,
}

export interface Token {
    access_token: string,
    refresh_token: string
}

export interface AuthService {
    generateTokens(payload: JWTPayload): Promise<Token>;

    verifyAccessToken(token: string): Promise<JWTPayload>;

    verifyRefreshToken(token: string): Promise<JWTPayload>;

    revokeToken(payload: JWTPayload): Promise<void>;
}

