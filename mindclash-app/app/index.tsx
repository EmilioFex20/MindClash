import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';

export default function Index() {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState<'/(tabs)/dashboard' | '/onboarding'>('/onboarding');

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  async function checkOnboardingStatus() {
    try {
      const username = await AsyncStorage.getItem('username');
      const hasCompletedOnboarding = !!username;
      
      setInitialRoute(hasCompletedOnboarding ? '/(tabs)/dashboard' : '/onboarding');
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setInitialRoute('/onboarding');
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return <Redirect href={initialRoute} />;
}