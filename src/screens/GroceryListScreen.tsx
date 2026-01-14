import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  CheckBox,
  Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { generateGroceryList } from '../utils/planUtils';
import { GroceryItem, IngredientCategory } from '../types';
import { Ionicons } from '@expo/vector-icons';

const CATEGORY_NAMES: Record<IngredientCategory, string> = {
  produce: 'Produce',
  meat: 'Meat & Seafood',
  dairy: 'Dairy',
  pantry: 'Pantry',
  frozen: 'Frozen',
  bakery: 'Bakery',
  beverages: 'Beverages',
  other: 'Other',
};

export default function GroceryListScreen() {
  const { currentPlan, user } = useApp();
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([]);

  useEffect(() => {
    if (currentPlan) {
      const items = generateGroceryList(currentPlan, user?.householdSize);
      setGroceryItems(items);
    }
  }, [currentPlan, user]);

  const toggleItem = (index: number) => {
    const updated = [...groceryItems];
    updated[index].checked = !updated[index].checked;
    setGroceryItems(updated);
  };

  const groupByCategory = () => {
    const grouped: Record<IngredientCategory, GroceryItem[]> = {
      produce: [],
      meat: [],
      dairy: [],
      pantry: [],
      frozen: [],
      bakery: [],
      beverages: [],
      other: [],
    };

    groceryItems.forEach(item => {
      grouped[item.category].push(item);
    });

    return grouped;
  };

  if (!currentPlan) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="list-outline" size={64} color="#ccc" />
        <Text style={styles.emptyText}>Create a weekly plan to generate a grocery list</Text>
      </View>
    );
  }

  const grouped = groupByCategory();
  const checkedCount = groceryItems.filter(item => item.checked).length;
  const totalCount = groceryItems.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Grocery List</Text>
        <Text style={styles.subtitle}>
          {checkedCount} of {totalCount} items
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {Object.entries(grouped).map(([category, items]) => {
          if (items.length === 0) return null;
          return (
            <View key={category} style={styles.categorySection}>
              <Text style={styles.categoryTitle}>
                {CATEGORY_NAMES[category as IngredientCategory]}
              </Text>
              {items.map((item, index) => {
                const globalIndex = groceryItems.findIndex(gi => gi.name === item.name);
                return (
                  <TouchableOpacity
                    key={`${category}-${index}`}
                    style={[
                      styles.itemRow,
                      item.checked && styles.itemRowChecked,
                    ]}
                    onPress={() => toggleItem(globalIndex)}
                  >
                    <View style={styles.checkboxContainer}>
                      {Platform.OS === 'ios' ? (
                        <Ionicons
                          name={item.checked ? 'checkbox' : 'square-outline'}
                          size={24}
                          color={item.checked ? '#2E7D32' : '#999'}
                        />
                      ) : (
                        <CheckBox
                          value={item.checked}
                          onValueChange={() => toggleItem(globalIndex)}
                          tintColors={{ true: '#2E7D32', false: '#999' }}
                        />
                      )}
                    </View>
                    <View style={styles.itemContent}>
                      <Text
                        style={[
                          styles.itemName,
                          item.checked && styles.itemNameChecked,
                        ]}
                      >
                        {item.name}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.itemQuantity,
                        item.checked && styles.itemQuantityChecked,
                      ]}
                    >
                      {item.quantity} {item.unit}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {totalCount > 0 && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={() => {
            const reset = groceryItems.map(item => ({ ...item, checked: false }));
            setGroceryItems(reset);
          }}
        >
          <Text style={styles.clearButtonText}>Clear All</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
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
  categorySection: {
    backgroundColor: '#fff',
    marginTop: 10,
    padding: 15,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemRowChecked: {
    opacity: 0.5,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    color: '#333',
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  itemQuantityChecked: {
    color: '#999',
  },
  clearButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#d32f2f',
    fontSize: 16,
    fontWeight: '600',
  },
});
