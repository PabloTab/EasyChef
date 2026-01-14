import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { planService } from '../services/planService';
import { WeeklyPlan } from '../types';
import { RootStackParamList } from '../navigation/types';

type CommunityScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function CommunityFeedScreen() {
  const navigation = useNavigation<CommunityScreenNavigationProp>();
  const [plans, setPlans] = useState<WeeklyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const publicPlans = await planService.getPublicPlans(20);
      setPlans(publicPlans);
    } catch (error) {
      console.error('Error loading plans:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPlans();
  };

  const handleLike = async (planId: string) => {
    try {
      await planService.likePlan(planId);
      const updatedPlans = plans.map(plan => {
        if (plan.id === planId) {
          return { ...plan, likes: (plan.likes || 0) + 1 };
        }
        return plan;
      });
      setPlans(updatedPlans);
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Community Plans</Text>
        <Text style={styles.subtitle}>Steal My Week - Share & Discover</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {plans.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No community plans yet</Text>
            <Text style={styles.emptySubtext}>Be the first to share your weekly plan!</Text>
          </View>
        ) : (
          plans.map(plan => (
            <TouchableOpacity
              key={plan.id}
              style={styles.planCard}
              onPress={() => navigation.navigate('PlanDetail', { planId: plan.id })}
            >
              <View style={styles.planHeader}>
                <View style={styles.planTitleContainer}>
                  <Text style={styles.planTitle}>{plan.title}</Text>
                  {plan.userName && (
                    <Text style={styles.planAuthor}>by {plan.userName}</Text>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.likeButton}
                  onPress={() => handleLike(plan.id)}
                >
                  <Ionicons name="heart-outline" size={20} color="#d32f2f" />
                  <Text style={styles.likeCount}>{plan.likes || 0}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.planStats}>
                <View style={styles.stat}>
                  <Ionicons name="people-outline" size={16} color="#666" />
                  <Text style={styles.statText}>{plan.householdSize} people</Text>
                </View>
                <View style={styles.stat}>
                  <Ionicons name="cash-outline" size={16} color="#666" />
                  <Text style={styles.statText}>${plan.estimatedCost.toFixed(2)}</Text>
                </View>
              </View>

              {plan.tags.length > 0 && (
                <View style={styles.tagsContainer}>
                  {plan.tags.slice(0, 3).map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}

              <TouchableOpacity
                style={styles.copyButton}
                onPress={() => navigation.navigate('PlanDetail', { planId: plan.id })}
              >
                <Text style={styles.copyButtonText}>View & Copy This Week</Text>
                <Ionicons name="arrow-forward" size={20} color="#2E7D32" />
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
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
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  planCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    margin: 15,
    marginBottom: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planTitleContainer: {
    flex: 1,
    marginRight: 10,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  planAuthor: {
    fontSize: 12,
    color: '#999',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
  },
  likeCount: {
    fontSize: 14,
    color: '#d32f2f',
    marginLeft: 4,
  },
  planStats: {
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
    marginBottom: 12,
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
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  copyButtonText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
});
