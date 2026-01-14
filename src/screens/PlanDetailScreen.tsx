import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { planService } from '../services/planService';
import { useApp } from '../context/AppContext';
import { WeeklyPlan, Meal } from '../types';
import MealCard from '../components/MealCard';
import { RootStackParamList } from '../navigation/types';

type PlanDetailRouteProp = RouteProp<RootStackParamList, 'PlanDetail'>;
type PlanDetailNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'] as const;

export default function PlanDetailScreen() {
  const route = useRoute<PlanDetailRouteProp>();
  const navigation = useNavigation<PlanDetailNavigationProp>();
  const { planId } = route.params;
  const { user, setCurrentPlan } = useApp();
  const [plan, setPlan] = useState<WeeklyPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [remixModalVisible, setRemixModalVisible] = useState(false);
  const [remixServings, setRemixServings] = useState('2');

  useEffect(() => {
    loadPlan();
  }, [planId]);

  const loadPlan = async () => {
    try {
      const loadedPlan = await planService.getPlan(planId);
      setPlan(loadedPlan);
      if (loadedPlan && loadedPlan.householdSize) {
        setRemixServings(loadedPlan.householdSize.toString());
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load plan');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!plan || !user) return;

    try {
      // Create a copy of the plan for the user
      const today = new Date();
      const monday = new Date(today);
      monday.setDate(today.getDate() - today.getDay() + 1);

      const newPlanId = await planService.createPlan({
        userId: user.id,
        title: `Copy of ${plan.title}`,
        mealsByDay: plan.mealsByDay,
        householdSize: user.householdSize,
        estimatedCost: plan.estimatedCost,
        tags: plan.tags,
        isPublic: false,
      });

      const newPlan = await planService.getPlan(newPlanId);
      if (newPlan) {
        setCurrentPlan(newPlan);
        Alert.alert('Success', 'Plan copied to your planner!', [
          { text: 'OK', onPress: () => navigation.navigate('MainTabs') },
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to copy plan');
    }
  };

  const handleRemix = async () => {
    if (!plan || !user) return;

    const servings = parseInt(remixServings) || plan.householdSize;
    const scaleFactor = servings / plan.householdSize;

    try {
      // Remix the plan by adjusting servings
      const remixedMealsByDay = plan.mealsByDay.map(dayPlan => ({
        ...dayPlan,
        breakfast: dayPlan.breakfast
          ? { ...dayPlan.breakfast, servings: Math.round(dayPlan.breakfast.servings * scaleFactor) }
          : undefined,
        lunch: dayPlan.lunch
          ? { ...dayPlan.lunch, servings: Math.round(dayPlan.lunch.servings * scaleFactor) }
          : undefined,
        dinner: dayPlan.dinner
          ? { ...dayPlan.dinner, servings: Math.round(dayPlan.dinner.servings * scaleFactor) }
          : undefined,
      }));

      const today = new Date();
      const monday = new Date(today);
      monday.setDate(today.getDate() - today.getDay() + 1);

      const newPlanId = await planService.createPlan({
        userId: user.id,
        title: `Remix: ${plan.title}`,
        mealsByDay: remixedMealsByDay,
        householdSize: servings,
        estimatedCost: plan.estimatedCost * scaleFactor,
        tags: plan.tags,
        isPublic: false,
      });

      const newPlan = await planService.getPlan(newPlanId);
      if (newPlan) {
        setCurrentPlan(newPlan);
        setRemixModalVisible(false);
        Alert.alert('Success', 'Plan remixed and added to your planner!', [
          { text: 'OK', onPress: () => navigation.navigate('MainTabs') },
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to remix plan');
    }
  };

  const handleLike = async () => {
    if (!plan) return;
    try {
      await planService.likePlan(plan.id);
      setPlan({ ...plan, likes: (plan.likes || 0) + 1 });
    } catch (error) {
      console.error('Error liking plan:', error);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Plan not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>{plan.title}</Text>
          {plan.userName && (
            <Text style={styles.author}>by {plan.userName}</Text>
          )}
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Ionicons name="people-outline" size={16} color="#666" />
              <Text style={styles.statText}>{plan.householdSize} people</Text>
            </View>
            <View style={styles.stat}>
              <Ionicons name="cash-outline" size={16} color="#666" />
              <Text style={styles.statText}>${plan.estimatedCost.toFixed(2)}</Text>
            </View>
            <TouchableOpacity style={styles.stat} onPress={handleLike}>
              <Ionicons name="heart-outline" size={16} color="#d32f2f" />
              <Text style={styles.statText}>{plan.likes || 0}</Text>
            </TouchableOpacity>
          </View>
          {plan.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {plan.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.mealsContainer}>
          {DAYS.map((dayName, dayIndex) => {
            const dayPlan = plan.mealsByDay[dayIndex];
            if (!dayPlan) return null;

            return (
              <View key={dayIndex} style={styles.daySection}>
                <Text style={styles.dayTitle}>{dayName}</Text>
                {MEAL_TYPES.map(mealType => {
                  const meal = dayPlan[mealType];
                  if (!meal) return null;
                  return (
                    <View key={mealType} style={styles.mealSection}>
                      <Text style={styles.mealTypeLabel}>
                        {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
                      </Text>
                      <MealCard meal={meal} />
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.copyButton]}
          onPress={handleCopy}
        >
          <Ionicons name="copy-outline" size={20} color="#2E7D32" />
          <Text style={styles.copyButtonText}>Copy This Week</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.remixButton]}
          onPress={() => setRemixModalVisible(true)}
        >
          <Ionicons name="create-outline" size={20} color="#fff" />
          <Text style={styles.remixButtonText}>Remix</Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={remixModalVisible}
        onRequestClose={() => setRemixModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Remix Plan</Text>
            <Text style={styles.modalLabel}>Household Size</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Number of people"
              value={remixServings}
              onChangeText={setRemixServings}
              keyboardType="number-pad"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setRemixModalVisible(false)}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSave]}
                onPress={handleRemix}
              >
                <Text style={styles.modalButtonText}>Remix</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  author: {
    fontSize: 14,
    color: '#999',
    marginBottom: 12,
  },
  stats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  statText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 12,
    color: '#2E7D32',
  },
  mealsContainer: {
    padding: 15,
  },
  daySection: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  mealSection: {
    marginBottom: 15,
  },
  mealTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 5,
  },
  copyButton: {
    backgroundColor: '#E8F5E9',
  },
  copyButtonText: {
    color: '#2E7D32',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  remixButton: {
    backgroundColor: '#2E7D32',
  },
  remixButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 20,
    width: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 10,
  },
  modalButtonCancel: {
    backgroundColor: '#f5f5f5',
  },
  modalButtonSave: {
    backgroundColor: '#2E7D32',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  modalButtonTextCancel: {
    color: '#666',
    fontWeight: '600',
  },
});
