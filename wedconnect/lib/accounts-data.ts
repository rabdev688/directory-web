export interface LoginAccount {
  userId: string;
  name: string;
  subtitle: string;
}

export const loginAccounts: LoginAccount[] = [
  { userId: "user-provider-1", name: "Lantern & Lace Events", subtitle: "Vendor" },
  { userId: "user-admin-1", name: "WedConnect Review Team", subtitle: "Review team" },
];
