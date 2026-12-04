export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  emailVerified: Boolean;
  image: any;
  hasFamily: Boolean | undefined;
};
