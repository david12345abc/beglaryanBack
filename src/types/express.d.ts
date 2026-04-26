declare namespace Express {
  interface UserInfo {
    id: number;
    username: string;
    role: string;
  }

  interface Request {
    user?: UserInfo;
  }
}
