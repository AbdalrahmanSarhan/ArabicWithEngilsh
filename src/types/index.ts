export interface Course {
  id: number;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  image: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  lessonsCount: number;
  price: number;
  status: 'published' | 'draft';
  studentsCount: number;
  instructor: string;
  category: string;
  lessons?: Lesson[];
  createdAt: string;
}

export interface Lesson {
  id: number;
  courseId: number;
  title: string;
  titleEn: string;
  description: string;
  content: string;
  videoUrl?: string;
  audioUrl?: string;
  duration: number;
  order: number;
  type: 'video' | 'text' | 'audio' | 'quiz';
  isActive: boolean;
  isCompleted?: boolean;
  createdAt: string;
}

export interface Exercise {
  id: number;
  lessonId: number;
  title: string;
  titleEn: string;
  type: 'multiple_choice' | 'fill_blank' | 'translation' | 'listening';
  question: string;
  questionEn: string;
  options?: string[];
  correctAnswer: string;
  points: number;
  isActive: boolean;
}

export interface Payment {
  id: number;
  userId: number;
  courseId: number;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: string;
  transactionId: string;
  createdAt: string;
}

export interface UserPoints {
  id: number;
  userId: number;
  points: number;
  source: 'exercise' | 'lesson_completion' | 'course_completion' | 'bonus';
  description: string;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  birthDate?: string;
  location?: string;
  bio?: string;
  avatar?: string;
  totalPoints: number;
  level: number;
  completedCourses: number;
  certificates: number;
  learningHours: number;
  isActive: boolean;
  createdAt: string;
}

export interface UserSettings {
  notifications: {
    email: boolean;
    push: boolean;
    sound: boolean;
    lessonReminders: boolean;
    achievementAlerts: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'friends' | 'private';
    showProgress: boolean;
    showAchievements: boolean;
  };
  learning: {
    autoplay: boolean;
    subtitles: boolean;
    playbackSpeed: number;
    dailyGoal: number;
  };
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  icon: string;
  date: string;
  type: 'course' | 'streak' | 'points' | 'exercise';
}