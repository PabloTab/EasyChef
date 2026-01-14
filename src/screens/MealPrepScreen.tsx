import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { generateMealPrepPlan } from '../utils/planUtils';
import { WeeklyPlan, MealPrepStep } from '../types';
import { RootStackParamList } from '../navigation/types';

type MealPrepRouteProp = RouteProp<RootStackParamList, 'MealPrep'>;

export default function MealPrepScreen() {
  const route = useRoute<MealPrepRouteProp>();
  const { plan } = route.params;
  const mealPrepPlan = generateMealPrepPlan(plan);

  const getStorageIcon = (storageType: string) => {
    switch (storageType) {
      case 'fridge':
        return 'snow-outline';
      case 'freezer':
        return 'ice-cream-outline';
      default:
        return 'cube-outline';
    }
  };

  const getStorageLabel = (storageType: string) => {
    switch (storageType) {
      case 'fridge':
        return 'Refrigerate';
      case 'freezer':
        return 'Freeze';
      default:
        return 'Store at room temperature';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Meal Prep Plan</Text>
        <View style={styles.totalTime}>
          <Ionicons name="time-outline" size={20} color="#2E7D32" />
          <Text style={styles.totalTimeText}>
            Total Prep Time: {mealPrepPlan.totalPrepTime} minutes
          </Text>
        </View>
      </View>

      <View style={styles.stepsContainer}>
        {mealPrepPlan.steps.map((step: MealPrepStep, index: number) => (
          <View key={index} style={styles.stepCard}>
            <View style={styles.stepHeader}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.stepMeta}>
                <View style={styles.stepTime}>
                  <Ionicons name="time-outline" size={16} color="#666" />
                  <Text style={styles.stepTimeText}>{step.estimatedTime} min</Text>
                </View>
                <View style={styles.stepStorage}>
                  <Ionicons
                    name={getStorageIcon(step.storageType) as any}
                    size={16}
                    color="#666"
                  />
                  <Text style={styles.stepStorageText}>
                    {getStorageLabel(step.storageType)}
                  </Text>
                </View>
              </View>
            </View>
            <Text style={styles.stepDescription}>{step.description}</Text>
            {step.meals.length > 0 && (
              <View style={styles.stepMeals}>
                <Text style={styles.stepMealsLabel}>Meals:</Text>
                <Text style={styles.stepMealsText}>{step.meals.join(', ')}</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      <View style={styles.tipContainer}>
        <Ionicons name="bulb-outline" size={24} color="#FFA726" />
        <Text style={styles.tipText}>
          Tip: Prep items on Sunday to save time during the week!
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    marginBottom: 12,
  },
  totalTime: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
  },
  totalTimeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E7D32',
    marginLeft: 8,
  },
  stepsContainer: {
    padding: 15,
  },
  stepCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  stepHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stepMeta: {
    flex: 1,
  },
  stepTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  stepTimeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  stepStorage: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepStorageText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  stepDescription: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
    marginBottom: 12,
  },
  stepMeals: {
    backgroundColor: '#f5f5f5',
    padding: 10,
    borderRadius: 6,
  },
  stepMealsLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  stepMealsText: {
    fontSize: 14,
    color: '#333',
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    margin: 15,
    padding: 15,
    borderRadius: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#E65100',
    marginLeft: 12,
    lineHeight: 20,
  },
});
