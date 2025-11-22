
import { User, UserRole, Homework, Announcement, SystemNotification } from '../types';

// Mock Database
let USERS: User[] = [
  {
    id: 'admin1',
    name: 'Master Admin',
    role: UserRole.ADMIN,
    username: 'ivamuc001',
    password: 'Ivamusic001',
    avatar: 'https://picsum.photos/id/1/200/200',
    stats: { students: 120, tasks: 5 }
  },
  {
    id: 'student1',
    name: 'Alice Melody',
    role: UserRole.STUDENT,
    username: 'IVA-S001',
    password: 'password123',
    avatar: 'https://picsum.photos/id/64/200/200',
    instrument: 'Piano',
    stats: { attendance: 92, tasks: 3 }
  },
  {
    id: 'teacher1',
    name: 'Prof. Harmony',
    role: UserRole.TEACHER,
    username: 'IVA-T001',
    avatar: 'https://picsum.photos/id/22/200/200',
    stats: { students: 45, tasks: 12 }
  }
];

const HOMEWORK: Homework[] = [
  {
    id: 'hw1',
    title: 'Major Scales Practice',
    description: 'Record a video playing C Major scale in 2 octaves.',
    dueDate: '2023-10-25',
    assignedBy: 'Prof. Harmony',
    status: 'pending',
    subject: 'Piano'
  },
  {
    id: 'hw2',
    title: 'Music Theory Basics',
    description: 'Complete the worksheet on intervals.',
    dueDate: '2023-10-28',
    assignedBy: 'Prof. Harmony',
    status: 'submitted',
    subject: 'Theory'
  }
];

const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'a1',
    title: 'Annual Recital',
    content: 'The winter recital will be held on December 15th.',
    date: '2 Oct',
    type: 'event'
  },
  {
    id: 'a2',
    title: 'School Closed',
    content: 'Academy closed for maintenance this Sunday.',
    date: '5 Oct',
    type: 'alert'
  }
];

let NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'n1',
    message: 'Welcome to the new term!',
    time: '1 day ago',
    type: 'info',
    targetRole: 'ALL'
  }
];

export const MockService = {
  login: async (username: string, role: UserRole, password?: string): Promise<User | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Case insensitive username match
        const normalizedInput = username.trim().toLowerCase();
        const user = USERS.find(u => u.username.toLowerCase() === normalizedInput && u.role === role);
        
        if (user) {
          // If the user has a specific password set, verify it
          if (user.password) {
            if (user.password === password) {
              resolve(user);
            } else {
              resolve(null);
            }
          } else {
             // Legacy/Mock behavior: If no password set on user object, allow access (or check hardcoded admin)
             if (role === UserRole.ADMIN) {
                if (password === 'Ivamusic001') resolve(user);
                else resolve(null);
             } else {
                resolve(user); // Allow students/teachers without passwords for now
             }
          }
        } else {
          resolve(null);
        }
      }, 800);
    });
  },

  getHomework: (studentId: string) => HOMEWORK,
  
  getAnnouncements: () => ANNOUNCEMENTS,

  getStats: () => {
    return {
      studentCount: USERS.filter(u => u.role === UserRole.STUDENT).length,
      teacherCount: USERS.filter(u => u.role === UserRole.TEACHER).length,
    };
  },

  addUser: (user: User) => {
    USERS.push(user);
    
    // Create notification if a student is added
    if (user.role === UserRole.STUDENT) {
      NOTIFICATIONS.unshift({
        id: Date.now().toString(),
        message: `New student registered: ${user.name} (${user.username}) - ${user.instrument || 'Music'}`,
        time: 'Just now',
        type: 'success',
        targetRole: UserRole.TEACHER
      });
    }
    
    return true;
  },

  updateUser: (user: User) => {
    const index = USERS.findIndex(u => u.id === user.id);
    if (index !== -1) {
      // Merge existing user with new data to preserve fields like 'password' if not provided in update
      USERS[index] = { ...USERS[index], ...user };
      return true;
    }
    return false;
  },

  getUsersByRole: (role: UserRole) => USERS.filter(u => u.role === role),
  
  deleteUser: (id: string) => {
    USERS = USERS.filter(u => u.id !== id);
  },

  getNotifications: (role: UserRole) => {
    return NOTIFICATIONS.filter(n => n.targetRole === 'ALL' || n.targetRole === role);
  }
};