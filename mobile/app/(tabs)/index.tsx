
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { userService, UserProfile } from '@src/features/user/user.service';
import { ApiError } from '@src/services/api-client';

const COLORS = {
  background: '#101827',
  card: '#1C293A',
  primary: '#42D392',
  secondary: '#8B5CF6',
  text: '#F8FAFC',
  muted: '#94A3B8',
  border: '#334155',
};

const fitnessGoalLabels: Record<string, string> = {
  LOSE_WEIGHT: 'Lose weight',
  MAINTAIN_WEIGHT: 'Maintain weight',
  BUILD_MUSCLE: 'Build muscle',
  IMPROVE_ENDURANCE: 'Improve endurance',
  GENERAL_FITNESS: 'General fitness',
};

const activityLabels: Record<string, string> = {
  SEDENTARY: 'Sedentary',
  LIGHTLY_ACTIVE: 'Lightly active',
  MODERATELY_ACTIVE: 'Moderately active',
  VERY_ACTIVE: 'Very active',
  EXTREMELY_ACTIVE: 'Extremely active',
};

export default function DashboardScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      setError(null);

      const data = await userService.getProfile();
      setProfile(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        router.replace('/(auth)/onboarding');
        return;
      }

      setError(
          err instanceof Error
              ? err.message
              : 'Could not load your profile.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const firstName = profile?.fullName?.split(' ')[0] ?? 'there';

  if (loading) {
    return (
        <SafeAreaView style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your dashboard...</Text>
        </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
        <SafeAreaView style={styles.centered}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorText}>
            {error ?? 'Your profile could not be loaded.'}
          </Text>

          <Pressable style={styles.retryButton} onPress={() => {
            setLoading(true);
            void loadProfile();
          }}>
            <Text style={styles.retryButtonText}>Try again</Text>
          </Pressable>
        </SafeAreaView>
    );
  }

  return (
      <SafeAreaView style={styles.container}>
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl
                  refreshing={refreshing}
                  onRefresh={() => {
                    setRefreshing(true);
                    void loadProfile();
                  }}
                  tintColor={COLORS.primary}
              />
            }
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.name}>{firstName} 👋</Text>
            </View>

            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {firstName.charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.subtitle}>
            Ready to make today count?
          </Text>

          {/* XP Card */}
          <View style={styles.xpCard}>
            <View style={styles.xpHeader}>
              <View>
                <Text style={styles.xpLabel}>YOUR JOURNEY</Text>
                <Text style={styles.levelText}>Level 1</Text>
              </View>

              <View style={styles.xpBadge}>
                <Text style={styles.xpBadgeText}>⭐ 120 XP</Text>
              </View>
            </View>

            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Level progress</Text>
              <Text style={styles.progressLabel}>120 / 300 XP</Text>
            </View>

            <View style={styles.progressBackground}>
              <View style={styles.progressFill} />
            </View>

            <Text style={styles.xpFooter}>
              Keep going! Every step counts.
            </Text>
          </View>

          {/* Profile Stats */}
          <Text style={styles.sectionTitle}>Your fitness profile</Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statIcon}>📏</Text>
              <Text style={styles.statValue}>
                {profile.heightCm ?? '--'}
              </Text>
              <Text style={styles.statLabel}>Height (cm)</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>⚖️</Text>
              <Text style={styles.statValue}>
                {profile.weightKg != null
                    ? Number(profile.weightKg).toFixed(1)
                    : '--'}
              </Text>
              <Text style={styles.statLabel}>Weight (kg)</Text>
            </View>
          </View>

          {/* Fitness Goal */}
          <Text style={styles.sectionTitle}>Your goal</Text>

          <View style={styles.goalCard}>
            <View style={styles.goalIcon}>
              <Text style={styles.goalEmoji}>🎯</Text>
            </View>

            <View style={styles.goalContent}>
              <Text style={styles.goalTitle}>
                {profile.fitnessGoal
                    ? fitnessGoalLabels[profile.fitnessGoal]
                    : 'No goal selected'}
              </Text>
              <Text style={styles.goalSubtitle}>
                Your personal fitness journey starts here.
              </Text>
            </View>
          </View>

          {/* Activity Level */}
          <Text style={styles.sectionTitle}>Activity level</Text>

          <View style={styles.activityCard}>
            <Text style={styles.activityIcon}>🔥</Text>
            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>
                {profile.activityLevel
                    ? activityLabels[profile.activityLevel]
                    : 'Not specified'}
              </Text>
              <Text style={styles.activitySubtitle}>
                Your current activity level
              </Text>
            </View>
          </View>

          {/* Quick Start */}
          <Text style={styles.sectionTitle}>Quick start</Text>

          <View style={styles.quickStartCard}>
            <Text style={styles.quickStartEmoji}>💪</Text>
            <View style={styles.quickStartContent}>
              <Text style={styles.quickStartTitle}>
                Time to get moving!
              </Text>
              <Text style={styles.quickStartSubtitle}>
                Your workouts and nutrition tools are coming next.
              </Text>
            </View>
          </View>

          <Text style={styles.footer}>
            FITQUEST · BUILD YOUR BEST SELF
          </Text>
        </ScrollView>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: COLORS.muted,
    marginTop: 16,
    fontSize: 14,
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  errorText: {
    color: COLORS.muted,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
  },
  retryButtonText: {
    color: COLORS.background,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 22,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  greeting: {
    color: COLORS.muted,
    fontSize: 15,
  },
  name: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 12,
    marginBottom: 24,
  },
  xpCard: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  xpLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  levelText: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '800',
    marginTop: 5,
  },
  xpBadge: {
    backgroundColor: '#293C48',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  xpBadgeText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 10,
  },
  progressLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  progressBackground: {
    height: 9,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    width: '40%',
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },
  xpFooter: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 12,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 27,
    marginBottom: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 13,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIcon: {
    fontSize: 22,
    marginBottom: 12,
  },
  statValue: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  goalIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#3A3157',
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalEmoji: {
    fontSize: 23,
  },
  goalContent: {
    flex: 1,
    marginLeft: 14,
  },
  goalTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '700',
  },
  goalSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activityIcon: {
    fontSize: 27,
    marginRight: 15,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  activitySubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  quickStartCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#203B38',
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: '#315B4F',
  },
  quickStartEmoji: {
    fontSize: 30,
    marginRight: 15,
  },
  quickStartContent: {
    flex: 1,
  },
  quickStartTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  quickStartSubtitle: {
    color: COLORS.text,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 35,
  },
});
