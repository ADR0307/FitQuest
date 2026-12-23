
import { useState } from 'react';
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { userService } from '@src/features/user/user.service';
import { ApiError } from '@src/services/api-client';

const GENDERS = [
    { label: 'Male', value: 'MALE' },
    { label: 'Female', value: 'FEMALE' },
    { label: 'Other', value: 'OTHER' },
    { label: 'Prefer not to say', value: 'PREFER_NOT_TO_SAY' },
] as const;

const ACTIVITY_LEVELS = [
    { label: 'Sedentary', value: 'SEDENTARY' },
    { label: 'Lightly active', value: 'LIGHTLY_ACTIVE' },
    { label: 'Moderately active', value: 'MODERATELY_ACTIVE' },
    { label: 'Very active', value: 'VERY_ACTIVE' },
    { label: 'Extremely active', value: 'EXTREMELY_ACTIVE' },
] as const;

const FITNESS_GOALS = [
    { label: 'Lose weight', value: 'LOSE_WEIGHT' },
    { label: 'Maintain weight', value: 'MAINTAIN_WEIGHT' },
    { label: 'Build muscle', value: 'BUILD_MUSCLE' },
    { label: 'Improve endurance', value: 'IMPROVE_ENDURANCE' },
    { label: 'General fitness', value: 'GENERAL_FITNESS' },
] as const;

export default function OnboardingScreen() {
    const router = useRouter();

    const [fullName, setFullName] = useState('');
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [gender, setGender] = useState<
        (typeof GENDERS)[number]['value'] | null
    >(null);
    const [heightCm, setHeightCm] = useState('');
    const [weightKg, setWeightKg] = useState('');
    const [activityLevel, setActivityLevel] = useState<
        (typeof ACTIVITY_LEVELS)[number]['value'] | null
    >(null);
    const [fitnessGoal, setFitnessGoal] = useState<
        (typeof FITNESS_GOALS)[number]['value'] | null
    >(null);

    const [loading, setLoading] = useState(false);

    const handleCreateProfile = async () => {
        if (!fullName.trim()) {
            Alert.alert('Missing information', 'Please enter your full name.');
            return;
        }

        const height = Number(heightCm);
        const weight = Number(weightKg);

        if (heightCm && (!Number.isFinite(height) || height <= 0)) {
            Alert.alert('Invalid height', 'Please enter a valid height.');
            return;
        }

        if (weightKg && (!Number.isFinite(weight) || weight <= 0)) {
            Alert.alert('Invalid weight', 'Please enter a valid weight.');
            return;
        }

        let formattedDateOfBirth: string | undefined;

        if (dateOfBirth) {
            const match = dateOfBirth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

            if (!match) {
                Alert.alert('Invalid date', 'Use the DD/MM/YYYY format.');
                return;
            }

            const [, day, month, year] = match;
            const parsedDate = new Date(Number(year), Number(month) - 1, Number(day));

            if (
                parsedDate.getFullYear() !== Number(year) ||
                parsedDate.getMonth() !== Number(month) - 1 ||
                parsedDate.getDate() !== Number(day)
            ) {
                Alert.alert('Invalid date', 'Please enter a valid date.');
                return;
            }

            formattedDateOfBirth = `${year}-${month}-${day}`;
        }

        setLoading(true);

        try {
            await userService.createProfile({
                fullName: fullName.trim(),
                ...(formattedDateOfBirth ? { dateOfBirth: formattedDateOfBirth } : {}),
                ...(gender ? { gender } : {}),
                ...(heightCm ? { heightCm: height } : {}),
                ...(weightKg ? { weightKg: weight } : {}),
                ...(activityLevel ? { activityLevel } : {}),
                ...(fitnessGoal ? { fitnessGoal } : {}),
            });

            router.replace('/(tabs)');
        } catch (error) {
            const message =
                error instanceof ApiError
                    ? error.message
                    : 'Could not create your profile. Please try again.';

            Alert.alert('Profile creation failed', message);
        } finally {
            setLoading(false);
        }
    };

    const renderOptions = (
        options: readonly { label: string; value: string }[],
        selected: string | null,
        onSelect: (value: string) => void,
    ) => (
        <View style={styles.optionsContainer}>
            {options.map((option) => (
                <Pressable
                    key={option.value}
                    onPress={() => onSelect(option.value)}
                    style={[
                        styles.option,
                        selected === option.value && styles.selectedOption,
                    ]}
                >
                    <Text
                        style={[
                            styles.optionText,
                            selected === option.value && styles.selectedOptionText,
                        ]}
                    >
                        {option.label}
                    </Text>
                </Pressable>
            ))}
        </View>
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
        >
            <Text style={styles.eyebrow}>FITQUEST</Text>

            <Text style={styles.title}>Let's set up your profile</Text>

            <Text style={styles.description}>
                Tell us a little about yourself so we can personalize your
                fitness journey.
            </Text>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Personal information</Text>

                <Text style={styles.label}>Full name *</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Your full name"
                    placeholderTextColor="#64748B"
                    value={fullName}
                    onChangeText={setFullName}
                    autoCapitalize="words"
                />

                <Text style={styles.label}>Date of birth</Text>
                <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor="#64748B"
                    value={dateOfBirth}
                    onChangeText={setDateOfBirth}
                    keyboardType="numbers-and-punctuation"
                    maxLength={10}
                />

                <Text style={styles.label}>Gender</Text>
                {renderOptions(GENDERS, gender, (value) =>
                    setGender(value as typeof gender)
                )}

                <Text style={styles.sectionTitle}>Physical information</Text>

                <Text style={styles.label}>Height (cm)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 180"
                    placeholderTextColor="#64748B"
                    value={heightCm}
                    onChangeText={setHeightCm}
                    keyboardType="decimal-pad"
                />

                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. 75"
                    placeholderTextColor="#64748B"
                    value={weightKg}
                    onChangeText={setWeightKg}
                    keyboardType="decimal-pad"
                />

                <Text style={styles.sectionTitle}>Activity level</Text>
                {renderOptions(ACTIVITY_LEVELS, activityLevel, (value) =>
                    setActivityLevel(value as typeof activityLevel)
                )}

                <Text style={styles.sectionTitle}>Fitness goal</Text>
                {renderOptions(FITNESS_GOALS, fitnessGoal, (value) =>
                    setFitnessGoal(value as typeof fitnessGoal)
                )}

                <Pressable
                    style={[
                        styles.submitButton,
                        loading && styles.disabledButton,
                    ]}
                    onPress={handleCreateProfile}
                    disabled={loading}
                >
                    <Text style={styles.submitButtonText}>
                        {loading ? 'Creating profile...' : 'Create my profile'}
                    </Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#101827',
    },
    content: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 48,
    },
    eyebrow: {
        color: '#42D392',
        fontSize: 13,
        fontWeight: '800',
        letterSpacing: 3,
        marginBottom: 12,
    },
    title: {
        color: '#F8FAFC',
        fontSize: 29,
        fontWeight: '800',
        marginBottom: 12,
    },
    description: {
        color: '#94A3B8',
        fontSize: 15,
        lineHeight: 23,
        marginBottom: 28,
    },
    card: {
        backgroundColor: '#1C293A',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: '#334155',
    },
    sectionTitle: {
        color: '#F8FAFC',
        fontSize: 18,
        fontWeight: '700',
        marginTop: 22,
        marginBottom: 16,
    },
    label: {
        color: '#CBD5E1',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
        marginTop: 12,
    },
    input: {
        backgroundColor: '#101827',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        color: '#F8FAFC',
        fontSize: 15,
    },
    optionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    option: {
        backgroundColor: '#101827',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 10,
        paddingHorizontal: 13,
        paddingVertical: 10,
    },
    selectedOption: {
        backgroundColor: '#173D35',
        borderColor: '#42D392',
    },
    optionText: {
        color: '#CBD5E1',
        fontSize: 13,
    },
    selectedOptionText: {
        color: '#42D392',
        fontWeight: '700',
    },
    submitButton: {
        backgroundColor: '#42D392',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 30,
    },
    disabledButton: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: '#101827',
        fontSize: 16,
        fontWeight: '800',
    },
});
