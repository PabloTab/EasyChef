import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { auth } from '../config/firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { BudgetRange, User } from '../types';
import { RootStackParamList } from '../navigation/types';

type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const BUDGET_OPTIONS: { label: string; value: BudgetRange }[] = [
  { label: 'Under $50', value: 'under-50' },
  { label: '$50 - $100', value: '50-100' },
  { label: '$100 - $150', value: '100-150' },
  { label: '$150 - $200', value: '150-200' },
  { label: '$200 - $300', value: '200-300' },
  { label: 'Over $300', value: 'over-300' },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [householdSize, setHouseholdSize] = useState('2');
  const [budgetRange, setBudgetRange] = useState<BudgetRange>('100-150');
  const [preferences, setPreferences] = useState<string[]>([]);
  const [isSignUp, setIsSignUp] = useState(true);
  const [loading, setLoading] = useState(false);

  const dietaryPreferences = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'Paleo'];

  const togglePreference = (pref: string) => {
    if (preferences.includes(pref)) {
      setPreferences(preferences.filter(p => p !== pref));
    } else {
      setPreferences([...preferences, pref]);
    }
  };

  // const handleAuth = async () => {
  //   if (!email || !password) {
  //     Alert.alert('Error', 'Please enter email and password');
  //     return;
  //   }

  //   setLoading(true);
  //   try {
  //     let user;
  //     if (isSignUp) {
  //       user = await authService.signUp(email, password);
  //       await authService.createUserProfile(user.uid, {
  //         id: user.uid,
  //         email,
  //         householdSize: parseInt(householdSize) || 2,
  //         budgetRange,
  //         preferences: preferences.length > 0 ? preferences : undefined,
  //       });
  //     } else {
  //       user = await authService.signIn(email, password);
  //     }
  //     navigation.replace('MainTabs');
  //   } catch (error: any) {
  //     Alert.alert('Error', error.message || 'Authentication failed');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleAuth = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
  
    setLoading(true);
  
    try {
      let userCredential;
  
      if (isSignUp) {
        // SIGN UP
        userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
  
        const user = userCredential.user;
  
        // OPTIONAL: create Firestore profile later
        // await createUserProfile(user.uid, {
        //   email,
        //   householdSize: parseInt(householdSize) || 2,
        //   budgetRange,
        //   preferences,
        // });
  
      } else {
        // SIGN IN
        userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
      }
  
      if (isSignUp && step === 1) {
        setStep(2);
      } else {
        navigation.replace('MainTabs');
      }
      
  
    } catch (error: any) {
      Alert.alert(
        isSignUp ? 'Sign up failed' : 'Sign in failed',
        error.message
      );
    } finally {
      setLoading(false);
    }
  };
  

  if (step === 1) {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>EasyChef</Text>
            <Text style={styles.subtitle}>Your Weekly Meal Planning Companion</Text>
          </View>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Sign Up</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setIsSignUp(!isSignUp)}>
              <Text style={styles.switchText}>
                {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Tell us about you</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Household Size</Text>
        <TextInput
          style={styles.input}
          placeholder="Number of people"
          value={householdSize}
          onChangeText={setHouseholdSize}
          keyboardType="number-pad"
        />

        <Text style={styles.label}>Weekly Budget</Text>
        <View style={styles.budgetGrid}>
          {BUDGET_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.budgetOption,
                budgetRange === option.value && styles.budgetOptionSelected,
              ]}
              onPress={() => setBudgetRange(option.value)}
            >
              <Text
                style={[
                  styles.budgetText,
                  budgetRange === option.value && styles.budgetTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Dietary Preferences (Optional)</Text>
        <View style={styles.preferencesGrid}>
          {dietaryPreferences.map(pref => (
            <TouchableOpacity
              key={pref}
              style={[
                styles.preferenceChip,
                preferences.includes(pref) && styles.preferenceChipSelected,
              ]}
              onPress={() => togglePreference(pref)}
            >
              <Text
                style={[
                  styles.preferenceText,
                  preferences.includes(pref) && styles.preferenceTextSelected,
                ]}
              >
                {pref}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleAuth}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Get Started</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginTop: 60,
    marginBottom: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  button: {
    backgroundColor: '#2E7D32',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  switchText: {
    color: '#2E7D32',
    textAlign: 'center',
    marginTop: 15,
    fontSize: 14,
  },
  budgetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 30,
  },
  budgetOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginRight: 10,
    marginBottom: 10,
    minWidth: '45%',
  },
  budgetOptionSelected: {
    borderColor: '#2E7D32',
    backgroundColor: '#E8F5E9',
  },
  budgetText: {
    fontSize: 14,
    color: '#333',
  },
  budgetTextSelected: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  preferencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 30,
  },
  preferenceChip: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    marginBottom: 10,
  },
  preferenceChipSelected: {
    borderColor: '#2E7D32',
    backgroundColor: '#E8F5E9',
  },
  preferenceText: {
    fontSize: 14,
    color: '#333',
  },
  preferenceTextSelected: {
    color: '#2E7D32',
    fontWeight: '600',
  },
});
