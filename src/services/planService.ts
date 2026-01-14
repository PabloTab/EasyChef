import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  increment,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { WeeklyPlan, DayMealPlan } from '../types';

export const planService = {
  async createPlan(plan: Omit<WeeklyPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const planRef = doc(collection(db, 'weeklyPlans'));
    const planData = {
      ...plan,
      id: planRef.id,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      likes: 0,
      comments: 0,
    };
    await setDoc(planRef, planData);
    return planRef.id;
  },

  async getPlan(planId: string): Promise<WeeklyPlan | null> {
    const planRef = doc(db, 'weeklyPlans', planId);
    const planSnap = await getDoc(planRef);
    if (planSnap.exists()) {
      const data = planSnap.data();
      return {
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as WeeklyPlan;
    }
    return null;
  },

  async getUserPlans(userId: string): Promise<WeeklyPlan[]> {
    const q = query(
      collection(db, 'weeklyPlans'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as WeeklyPlan;
    });
  },

  async getPublicPlans(limitCount: number = 20): Promise<WeeklyPlan[]> {
    const q = query(
      collection(db, 'weeklyPlans'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as WeeklyPlan;
    });
  },

  async updatePlan(planId: string, updates: Partial<WeeklyPlan>): Promise<void> {
    const planRef = doc(db, 'weeklyPlans', planId);
    await updateDoc(planRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  },

  async likePlan(planId: string): Promise<void> {
    const planRef = doc(db, 'weeklyPlans', planId);
    await updateDoc(planRef, {
      likes: increment(1),
    });
  },
};
