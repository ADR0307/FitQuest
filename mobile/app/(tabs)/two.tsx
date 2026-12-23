import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { userService, UserProfile } from '@src/features/user/user.service';

const COLORS = {
  background: '#101827',
  card: '#1C293A',
  primary: '#42D392',
  secondary: '#8B5CF6',
  text: '#F8FAFC',
  muted: '#94A3B8',
  border: '#334155',
};

type ProfileForm = {
  fullName: string;
  dateOfBirth: string;
  gender: UserProfile['gender'] | null;
  heightCm: string;
  weightKg: string;
  activityLevel: UserProfile['activityLevel'] | null;
  fitnessGoal: UserProfile['fitnessGoal'] | null;
};

const goalLabels: Record<string, string> = {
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

const genderLabels: Record<string, string> = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other',
  PREFER_NOT_TO_SAY: 'Prefer not to say',
};

function formatDate(date: string | null | undefined): string {
  if (!date) {
    return 'Not specified';
  }

  const parts = date.split('-');

  if (parts.length !== 3) {
    return date;
  }

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function createForm(profile: UserProfile): ProfileForm {
  return {
    fullName: profile.fullName ?? '',
    dateOfBirth:
        profile.dateOfBirth
            ? formatDate(profile.dateOfBirth)
            : '',
    gender: profile.gender ?? null,
    heightCm: profile.heightCm?.toString() ?? '',
    weightKg: profile.weightKg?.toString() ?? '',
    activityLevel: profile.activityLevel ?? null,
    fitnessGoal: profile.fitnessGoal ?? null,
  };
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<ProfileForm>({
    fullName: '',
    dateOfBirth: '',
    gender: null,
    heightCm: '',
    weightKg: '',
    activityLevel: null,
    fitnessGoal: null,
  });

  const loadProfile = useCallback(async () => {
    try {
      setError(null);

      const data = await userService.getProfile();

      setProfile(data);
      setForm(createForm(data));
    } catch (err) {
      setError(
          err instanceof Error
              ? err.message
              : 'Could not load your profile.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleCancel = () => {
    if (profile) {
      setForm(createForm(profile));
    }

    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!profile) {
      return;
    }

    if (!form.fullName.trim()) {
      Alert.alert('Validation error', 'Full name is required.');
      return;
    }

    // Validate and convert DD/MM/YYYY to YYYY-MM-DD.
    let formattedDateOfBirth: string | undefined;

    if (form.dateOfBirth.trim()) {
      const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
      const match = form.dateOfBirth.trim().match(dateRegex);

      if (!match) {
        Alert.alert(
            'Invalid date',
            'Please use DD/MM/YYYY format.',
        );
        return;
      }

      const [, day, month, year] = match;

      const date = new Date(
          Number(year),
          Number(month) - 1,
          Number(day),
      );

      if (
          date.getFullYear() !== Number(year) ||
          date.getMonth() !== Number(month) - 1 ||
          date.getDate() !== Number(day)
      ) {
        Alert.alert('Invalid date', 'Please enter a valid date.');
        return;
      }

      formattedDateOfBirth = `${year}-${month}-${day}`;
    }

    const height = form.heightCm.trim()
        ? Number(form.heightCm.replace(',', '.'))
        : undefined;

    const weight = form.weightKg.trim()
        ? Number(form.weightKg.replace(',', '.'))
        : undefined;

    if (
        height !== undefined &&
        (!Number.isFinite(height) || height <= 0 || height > 300)
    ) {
      Alert.alert('Invalid height', 'Enter a valid height in cm.');
      return;
    }

    if (
        weight !== undefined &&
        (!Number.isFinite(weight) || weight <= 0 || weight > 500)
    ) {
      Alert.alert('Invalid weight', 'Enter a valid weight in kg.');
      return;
    }

    try {
      setSaving(true);

      await userService.updateProfile({
        fullName: form.fullName.trim(),
        dateOfBirth: formattedDateOfBirth,
        gender: form.gender,
        heightCm: height,
        weightKg: weight,
        activityLevel: form.activityLevel,
        fitnessGoal: form.fitnessGoal,
      });

      // Fetch the saved profile again so the screen displays
      // the actual values returned by the backend.
      const updatedProfile = await userService.getProfile();

      setProfile(updatedProfile);
      setForm(createForm(updatedProfile));
      setIsEditing(false);

      Alert.alert('Success', 'Your profile has been updated!');
    } catch (err) {
      Alert.alert(
          'Update failed',
          err instanceof Error
              ? err.message
              : 'Something went wrong.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
        <SafeAreaView style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            Loading your profile...
          </Text>
        </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
        <SafeAreaView style={styles.centered}>
          <Text style={styles.errorTitle}>
            Unable to load profile
          </Text>

          <Text style={styles.errorText}>
            {error ?? 'Profile information is unavailable.'}
          </Text>

          <Pressable
              style={styles.retryButton}
              onPress={() => {
                setLoading(true);
                void loadProfile();
              }}
          >
            <Text style={styles.retryButtonText}>Try again</Text>
          </Pressable>
        </SafeAreaView>
    );
  }

  const initial =
      profile.fullName?.charAt(0).toUpperCase() ?? '?';

  return (
      <SafeAreaView style={styles.container}>
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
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
          <Text style={styles.pageTitle}>My Profile</Text>

          <Text style={styles.pageSubtitle}>
            Your personal information and fitness details.
          </Text>

          {isEditing ? (
              <View style={styles.formCard}>
                <Text style={styles.formTitle}>
                  Edit your profile
                </Text>

                <Text style={styles.fieldLabel}>Full name</Text>
                <TextInput
                    style={styles.input}
                    value={form.fullName}
                    onChangeText={(value) =>
                        setForm((current) => ({
                          ...current,
                          fullName: value,
                        }))
                    }
                    placeholder="Your full name"
                    placeholderTextColor={COLORS.muted}
                    autoCapitalize="words"
                />

                <Text style={styles.fieldLabel}>
                  Date of birth (DD/MM/YYYY)
                </Text>
                <TextInput
                    style={styles.input}
                    value={form.dateOfBirth}
                    onChangeText={(value) =>
                        setForm((current) => ({
                          ...current,
                          dateOfBirth: value,
                        }))
                    }
                    placeholder="15/05/2000"
                    placeholderTextColor={COLORS.muted}
                    keyboardType="numbers-and-punctuation"
                />

                <Text style={styles.fieldLabel}>Height (cm)</Text>
                <TextInput
                    style={styles.input}
                    value={form.heightCm}
                    onChangeText={(value) =>
                        setForm((current) => ({
                          ...current,
                          heightCm: value,
                        }))
                    }
                    placeholder="180"
                    placeholderTextColor={COLORS.muted}
                    keyboardType="decimal-pad"
                />

                <Text style={styles.fieldLabel}>Weight (kg)</Text>
                <TextInput
                    style={styles.input}
                    value={form.weightKg}
                    onChangeText={(value) =>
                        setForm((current) => ({
                          ...current,
                          weightKg: value,
                        }))
                    }
                    placeholder="75"
                    placeholderTextColor={COLORS.muted}
                    keyboardType="decimal-pad"
                />

                <View style={styles.formActions}>
                  <Pressable
                      style={[
                        styles.saveButton,
                        saving && styles.disabledButton,
                      ]}
                      onPress={() => void handleSave()}
                      disabled={saving}
                  >
                    {saving ? (
                        <ActivityIndicator color={COLORS.background} />
                    ) : (
                        <Text style={styles.saveButtonText}>
                          Save changes
                        </Text>
                    )}
                  </Pressable>

                  <Pressable
                      style={styles.cancelButton}
                      onPress={handleCancel}
                      disabled={saving}
                  >
                    <Text style={styles.cancelButtonText}>
                      Cancel
                    </Text>
                  </Pressable>
                </View>
              </View>
          ) : (
              <>
                <Pressable
                    style={styles.editButton}
                    onPress={() => {
                      setForm(createForm(profile));
                      setIsEditing(true);
                    }}
                >
                  <Text style={styles.editButtonText}>
                    ✏️ Edit profile
                  </Text>
                </Pressable>

                <View style={styles.profileHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {initial}
                    </Text>
                  </View>

                  <Text style={styles.name}>
                    {profile.fullName ?? 'FitQuest User'}
                  </Text>

                  <Text style={styles.memberLabel}>
                    FITQUEST MEMBER
                  </Text>
                </View>

                <Text style={styles.sectionTitle}>
                  Personal information
                </Text>

                <View style={styles.infoCard}>
                  <InfoRow
                      label="Full name"
                      value={profile.fullName ?? 'Not specified'}
                  />

                  <InfoRow
                      label="Date of birth"
                      value={formatDate(profile.dateOfBirth)}
                  />

                  <InfoRow
                      label="Gender"
                      value={
                        profile.gender
                            ? genderLabels[profile.gender] ?? profile.gender
                            : 'Not specified'
                      }
                      last
                  />
                </View>

                <Text style={styles.sectionTitle}>
                  Fitness information
                </Text>

                <View style={styles.infoCard}>
                  <InfoRow
                      label="Height"
                      value={
                        profile.heightCm != null
                            ? `${profile.heightCm} cm`
                            : 'Not specified'
                      }
                  />

                  <InfoRow
                      label="Weight"
                      value={
                        profile.weightKg != null
                            ? `${Number(profile.weightKg).toFixed(1)} kg`
                            : 'Not specified'
                      }
                  />

                  <InfoRow
                      label="Activity level"
                      value={
                        profile.activityLevel
                            ? activityLabels[profile.activityLevel] ??
                            profile.activityLevel
                            : 'Not specified'
                      }
                  />

                  <InfoRow
                      label="Fitness goal"
                      value={
                        profile.fitnessGoal
                            ? goalLabels[profile.fitnessGoal] ??
                            profile.fitnessGoal
                            : 'Not specified'
                      }
                      last
                  />
                </View>

                <Text style={styles.sectionTitle}>
                  Account information
                </Text>

                <View style={styles.infoCard}>
                  <InfoRow
                      label="Profile created"
                      value={formatDate(
                          profile.createdAt?.split('T')[0],
                      )}
                  />

                  <InfoRow
                      label="Last updated"
                      value={formatDate(
                          profile.updatedAt?.split('T')[0],
                      )}
                      last
                  />
                </View>

                <View style={styles.bottomCard}>
                  <Text style={styles.bottomEmoji}>🌱</Text>

                  <Text style={styles.bottomTitle}>
                    Keep growing!
                  </Text>

                  <Text style={styles.bottomSubtitle}>
                    Every small improvement brings you closer to
                    your goals.
                  </Text>
                </View>

                <Text style={styles.footer}>
                  FITQUEST · BUILD YOUR BEST SELF
                </Text>
              </>
          )}
        </ScrollView>
      </SafeAreaView>
  );
}

function InfoRow({
                   label,
                   value,
                   last = false,
                 }: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
      <View
          style={[
            styles.infoRow,
            !last && styles.infoRowBorder,
          ]}
      >
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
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
  },
  errorTitle: {
    color: COLORS.text,
    fontSize: 21,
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
    paddingHorizontal: 25,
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
  pageTitle: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 12,
  },
  pageSubtitle: {
    color: COLORS.muted,
    fontSize: 14,
    marginTop: 7,
  },
  editButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  editButtonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: '700',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
    marginTop: 15,
    backgroundColor: COLORS.card,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    color: COLORS.text,
    fontSize: 38,
    fontWeight: '800',
  },
  name: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '800',
  },
  memberLabel: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 8,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 27,
    marginBottom: 13,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    paddingHorizontal: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoRow: {
    minHeight: 57,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    color: COLORS.muted,
    fontSize: 13,
    flexShrink: 0,
  },
  infoValue: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'right',
  },
  bottomCard: {
    alignItems: 'center',
    backgroundColor: '#203B38',
    borderRadius: 20,
    padding: 22,
    marginTop: 28,
    borderWidth: 1,
    borderColor: '#315B4F',
  },
  bottomEmoji: {
    fontSize: 30,
    marginBottom: 10,
  },
  bottomTitle: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  bottomSubtitle: {
    color: COLORS.text,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 7,
  },
  footer: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 30,
  },
  formCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 20,
    marginTop: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  formTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
  },
  fieldLabel: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.background,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  formActions: {
    marginTop: 25,
    gap: 12,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.background,
    fontWeight: '700',
    fontSize: 15,
  },
  cancelButton: {
    backgroundColor: COLORS.border,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: COLORS.text,
    fontWeight: '700',
    fontSize: 15,
  },
});