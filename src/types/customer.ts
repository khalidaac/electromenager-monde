export interface CustomerProfile {
  userId: string;
  customerId?: string | null;
  fullName: string;
  phone: string;
  email: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  createdAtISO?: string;
  updatedAtISO?: string;
}

export interface CustomerAddress {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  address: string;
  instructions: string;
  isDefault: boolean;
  createdAtISO?: string;
  updatedAtISO?: string;
}

export interface CustomerAuthUser {
  id: string;
  email: string;
  emailConfirmedAt?: string | null;
}
