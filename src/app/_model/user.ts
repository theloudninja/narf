export interface User {
  userId: string;
  username: string;
  displayName: string;
  firstName: string;
  lastName: string;
  password: string;
  authdata?: string;
  ticket: string;
  storeNumber: string;
  storeNumberInternal: string;
  groups: string[];
  isLoggedIn: boolean;
}
