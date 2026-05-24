export interface CreateFamily {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FamilyMember {
  email: string;
  name: string;
}
