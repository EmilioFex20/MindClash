import { useState, useEffect } from 'react';
import { usePathname } from 'expo-router';

export function useNavigationTab() {
  const [selectedTab, setSelectedTab] = useState('home');
  const pathname = usePathname();

  useEffect(() => {
    // Update selected tab based on current route
    if (pathname.includes('/dashboard')) {
      setSelectedTab('home');
    } else if (pathname.includes('/daily-quiz')) {
      setSelectedTab('quiz');
    } else if (pathname.includes('/duel')) {
      setSelectedTab('duel');
    } else if (pathname.includes('/leaderboard')) {
      setSelectedTab('leaderboard');
    } else if (pathname.includes('/profile')) {
      setSelectedTab('profile');
    }
  }, [pathname]);

  return { selectedTab, setSelectedTab };
}