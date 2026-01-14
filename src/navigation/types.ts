import { NavigatorScreenParams } from '@react-navigation/native';
import { WeeklyPlan } from '../types';

export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  PlanDetail: { planId: string };
  MealPrep: { plan: WeeklyPlan };
};

export type MainTabParamList = {
  Planner: undefined;
  Grocery: undefined;
  Community: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
