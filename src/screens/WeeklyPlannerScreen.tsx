import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { planService } from '../services/planService';
import { WeeklyPlan, DayMealPlan, Meal, MealType, BudgetRange } from '../types';
import { calculatePlanCost, getTotalPrepTime } from '../utils/planUtils';
import MealCard from '../components/MealCard';
import { RootStackParamList } from '../navigation/types';

type WeeklyPlannerScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner'];

export default function WeeklyPlannerScreen() {
  const navigation = useNavigation<WeeklyPlannerScreenNavigationProp>();
  const { user, currentPlan, setCurrentPlan } = useApp();
  const [mealsByDay, setMealsByDay] = useState<DayMealPlan[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [selectedMealType, setSelectedMealType] = useState<MealType>('dinner');
  const [modalVisible, setModalVisible] = useState(false);
  const [mealName, setMealName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentPlan) {
      setMealsByDay(currentPlan.mealsByDay);
    } else {
      // Initialize with empty week
      const today = new Date();
      const monday = new Date(today);
      monday.setDate(today.getDate() - today.getDay() + 1);
      const week: DayMealPlan[] = DAYS.map((_, index) => {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);
        return {
          date: date.toISOString().split('T')[0],
        };
      });
      setMealsByDay(week);
    }
  }, [currentPlan]);

  const initializePlan = async () => {
    if (!user) return;

    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + 1);
    const week: DayMealPlan[] = DAYS.map((_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return {
        date: date.toISOString().split('T')[0],
      };
    });

    try {
      const planId = await planService.createPlan({
        userId: user.id,
        title: `Week of ${monday.toLocaleDateString()}`,
        mealsByDay: week,
        householdSize: user.householdSize,
        estimatedCost: 0,
        tags: [],
        isPublic: false,
      });
      const newPlan = await planService.getPlan(planId);
      if (newPlan) {
        setCurrentPlan(newPlan);
        setMealsByDay(newPlan.mealsByDay);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create plan');
    }
  };

  const addMeal = async () => {
    if (!mealName.trim()) {
      Alert.alert('Error', 'Please enter a meal name');
      return;
    }

    if (!currentPlan) {
      await initializePlan();
    }

    const newMeal: Meal = {
      id: Date.now().toString(),
      name: mealName,
      ingredients: [],
      prepTime: 30,
      servings: user?.householdSize || 2,
      estimatedCost: 10,
      tags: [],
    };

    const updatedMeals = [...mealsByDay];
    updatedMeals[selectedDay][selectedMealType] = newMeal;

    setMealsByDay(updatedMeals);
    setMealName('');
    setModalVisible(false);

    // Update plan in database
    if (currentPlan) {
      const updatedCost = calculatePlanCost({ ...currentPlan, mealsByDay: updatedMeals });
      await planService.updatePlan(currentPlan.id, {
        mealsByDay: updatedMeals,
        estimatedCost: updatedCost,
      });
      const updatedPlan = await planService.getPlan(currentPlan.id);
      if (updatedPlan) {
        setCurrentPlan(updatedPlan);
      }
    }
  };

  const deleteMeal = (dayIndex: number, mealType: MealType) => {
    Alert.alert(
      'Delete Meal',
      'Are you sure you want to delete this meal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedMeals = [...mealsByDay];
            updatedMeals[dayIndex][mealType] = undefined;

            setMealsByDay(updatedMeals);

            if (currentPlan) {
              const updatedCost = calculatePlanCost({ ...currentPlan, mealsByDay: updatedMeals });
              await planService.updatePlan(currentPlan.id, {
                mealsByDay: updatedMeals,
                estimatedCost: updatedCost,
              });
              const updatedPlan = await planService.getPlan(currentPlan.id);
              if (updatedPlan) {
                setCurrentPlan(updatedPlan);
              }
            }
          },
        },
      ]
    );
  };

  const duplicateMeal = (dayIndex: number, mealType: MealType) => {
    const meal = mealsByDay[dayIndex][mealType];
    if (!meal) return;

    const nextDayIndex = (dayIndex + 1) % DAYS.length;
    const updatedMeals = [...mealsByDay];
    updatedMeals[nextDayIndex][mealType] = { ...meal, id: Date.now().toString() };

    setMealsByDay(updatedMeals);

    if (currentPlan) {
      const updatedCost = calculatePlanCost({ ...currentPlan, mealsByDay: updatedMeals });
      planService.updatePlan(currentPlan.id, {
        mealsByDay: updatedMeals,
        estimatedCost: updatedCost,
      });
    }
  };

  const totalCost = currentPlan ? currentPlan.estimatedCost : calculatePlanCost({
    ...currentPlan!,
    mealsByDay,
    estimatedCost: 0,
  } as WeeklyPlan);

  const totalPrepTime = currentPlan ? getTotalPrepTime(currentPlan) : getTotalPrepTime({
    ...currentPlan!,
    mealsByDay,
  } as WeeklyPlan);

  if (!currentPlan && user) {
    return (
      <View style={styles.centerContainer}>
        <TouchableOpacity style={styles.createButton} onPress={initializePlan}>
          <Text style={styles.createButtonText}>Create Your First Weekly Plan</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Total Cost</Text>
            <Text style={styles.statValue}>${totalCost.toFixed(2)}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Prep Time</Text>
            <Text style={styles.statValue}>{totalPrepTime} min</Text>
          </View>
        </View>

        <View style={styles.daysContainer}>
          {DAYS.map((day, index) => (
            <View key={index} style={styles.daySection}>
              <Text style={styles.dayTitle}>{day}</Text>
              {MEAL_TYPES.map(mealType => {
                const meal = mealsByDay[index]?.[mealType];
                return (
                  <View key={mealType} style={styles.mealSection}>
                    <View style={styles.mealTypeHeader}>
                      <Text style={styles.mealTypeLabel}>{mealType.charAt(0).toUpperCase() + mealType.slice(1)}</Text>
                      <View style={styles.mealActions}>
                        {meal && (
                          <>
                            <TouchableOpacity onPress={() => duplicateMeal(index, mealType)}>
                              <Ionicons name="copy-outline" size={18} color="#2E7D32" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => deleteMeal(index, mealType)}>
                              <Ionicons name="trash-outline" size={18} color="#d32f2f" />
                            </TouchableOpacity>
                          </>
                        )}
                        <TouchableOpacity
                          onPress={() => {
                            setSelectedDay(index);
                            setSelectedMealType(mealType);
                            setModalVisible(true);
                          }}
                        >
                          <Ionicons name="add-circle-outline" size={20} color="#2E7D32" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    {meal && (
                      <MealCard
                        meal={meal}
                        onDelete={() => deleteMeal(index, mealType)}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            if (currentPlan) {
              navigation.navigate('MealPrep', { plan: currentPlan });
            }
          }}
        >
          <Ionicons name="restaurant-outline" size={24} color="#2E7D32" />
          <Text style={styles.actionButtonText}>Meal Prep</Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Meal</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Meal name"
              value={mealName}
              onChangeText={setMealName}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSave]}
                onPress={addMeal}
              >
                <Text style={styles.modalButtonText}>Add</Text>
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
    padding: 20,
  },
  createButton: {
    backgroundColor: '#2E7D32',
    padding: 20,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  daysContainer: {
    padding: 10,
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
    marginBottom: 10,
  },
  mealSection: {
    marginBottom: 15,
  },
  mealTypeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  mealActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bottomActions: {
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#2E7D32',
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
