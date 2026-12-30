export type PublicUser = {
  _id: string;
  firstName: string;
  lastName?: string;
  age?: number;
  gender?: string;
  about?: string;
  profilePicture: string;
  skills?: string[];
  // Only present on the logged-in user's own record
  isAdmin?: boolean;
};

export type AdminUser = {
  _id: string;
  firstName: string;
  lastName: string;
  emailId: string;
  age?: number;
  gender?: string;
  about?: string;
  skills: string[];
  isAdmin: boolean;
  createdAt?: string;
};

export type ConnectionRequestItem = { _id: string; fromUserId: PublicUser };

export type ChatMessage = {
  _id: string;
  senderId: string;
  firstName: string;
  lastName: string;
  text: string;
  createdAt: string;
};
