export interface UserProfile {
  username: string;
  email: string;
  passwordHash: string;
  fullName: string;
  isLoggedIn: boolean;
}

export interface Reminder {
  id: string; // Document ID in firestore
  title: string;
  message: string;
  targetTime: number; // long timestamp in millis
  repeatType: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  category: 'General' | 'Work' | 'Personal' | 'Health' | 'Future Message';
  isActive: boolean;
  isSent: boolean;
  recipient: string | null;
  createdAt: number;
  userId: string; // The username of the owner
}
