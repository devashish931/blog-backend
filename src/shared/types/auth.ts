export type TLoginInput = {
  email: string;
  password: string;
};

export interface IUser {
  email: string;
  password: string;
  name: string;
  username: string;
  createdAt: Date;
}

export type TRegisterInput = Partial<IUser>;
export interface IUserMethods {
  isValidPassword: (password: string) => Promise<boolean>;
}
