export type PublicUser = {
  _id: string;
  firstName: string;
  lastName?: string;
  age?: number;
  gender?: string;
  about?: string;
  profilePicture: string;
  skills?: string[];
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
