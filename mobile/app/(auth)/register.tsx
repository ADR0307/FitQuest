
import { useState } from 'react';
import {
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { authService } from '@src/features/auth/auth.service';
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

export default function RegisterScreen() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        if (isLoading) return;

        if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert('Missing information', 'Please complete all fields.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            Alert.alert('Invalid email', 'Please enter a valid email address.');
            return;
        }

        if (password.length < 8 || password.length > 72) {
            Alert.alert(
                'Invalid password',
                'Your password must contain between 8 and 72 characters.',
            );
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Password mismatch', 'Your passwords do not match.');
            return;
        }

        if (!acceptedTerms) {
            Alert.alert(
                'Terms and conditions',
                'Please accept the Terms & Conditions to continue.',
            );
            return;
        }

        setIsLoading(true);

        try {
            const response = await authService.register({
                email: email.trim().toLowerCase(),
                password,
            });

            Alert.alert(
                'Account created!',
                'Your FitQuest account has been created. Please check your email and verify your address before logging in.',
                [
                    {
                        text: 'Continue to login',
                        onPress: () => router.replace('/login'),
                    },
                ],
            );

        } catch (error) {
            let message = 'Something went wrong. Please try again.';

            if (error instanceof ApiError) {
                message = error.message;
            } else if (error instanceof Error) {
                message = error.message;
            }

            Alert.alert('Registration failed', message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleRegister = () => {
        Alert.alert(
            'Google Sign-In',
            'Google authentication will be connected separately.',
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.screen}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.container}>
                    <View style={styles.brandContainer}>
                        <View style={styles.logoMark}>
                            <Text style={styles.logoLetter}>F</Text>
                        </View>

                        <Text style={styles.brandName}>FitQuest</Text>

                        <Text style={styles.tagline}>
                            YOUR BODY. YOUR GOALS. YOUR GAME.
                        </Text>
                    </View>

                    <View style={styles.headingContainer}>
                        <Text style={styles.heading}>Create your account</Text>
                        <Text style={styles.description}>
                            Start your journey towards a healthier, stronger you.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Full name</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="John Doe"
                                placeholderTextColor={COLORS.muted}
                                value={fullName}
                                onChangeText={setFullName}
                                autoCapitalize="words"
                                autoComplete="name"
                                textContentType="name"
                                accessibilityLabel="Full name"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email address</Text>

                            <TextInput
                                style={styles.input}
                                placeholder="you@example.com"
                                placeholderTextColor={COLORS.muted}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                autoComplete="email"
                                textContentType="emailAddress"
                                accessibilityLabel="Email address"
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>

                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    placeholder="At least 8 characters"
                                    placeholderTextColor={COLORS.muted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    autoComplete="new-password"
                                    textContentType="newPassword"
                                    accessibilityLabel="Password"
                                />

                                <Pressable
                                    onPress={() => setShowPassword(!showPassword)}
                                    hitSlop={10}
                                >
                                    <Text style={styles.showPassword}>
                                        {showPassword ? 'Hide' : 'Show'}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirm password</Text>

                            <View style={styles.passwordContainer}>
                                <TextInput
                                    style={styles.passwordInput}
                                    placeholder="Re-enter your password"
                                    placeholderTextColor={COLORS.muted}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    autoCapitalize="none"
                                    autoComplete="new-password"
                                    accessibilityLabel="Confirm password"
                                />

                                <Pressable
                                    onPress={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    hitSlop={10}
                                >
                                    <Text style={styles.showPassword}>
                                        {showConfirmPassword ? 'Hide' : 'Show'}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        <Pressable
                            style={styles.termsRow}
                            onPress={() => setAcceptedTerms(!acceptedTerms)}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: acceptedTerms }}
                        >
                            <View
                                style={[
                                    styles.checkbox,
                                    acceptedTerms && styles.checkboxChecked,
                                ]}
                            >
                                {acceptedTerms && (
                                    <Text style={styles.checkmark}>✓</Text>
                                )}
                            </View>

                            <Text style={styles.termsText}>
                                I agree to the{' '}
                                <Text style={styles.termsLink}>Terms & Conditions</Text>
                                {' '}and{' '}
                                <Text style={styles.termsLink}>Privacy Policy</Text>
                            </Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.registerButton,
                                pressed && styles.buttonPressed,
                                isLoading && styles.buttonDisabled,
                            ]}
                            onPress={handleRegister}
                            disabled={isLoading}
                            accessibilityRole="button"
                        >
                            {isLoading ? (
                                <ActivityIndicator color={COLORS.background} />
                            ) : (
                                <>
                                    <Text style={styles.registerButtonText}>
                                        Create Account
                                    </Text>
                                    <Text style={styles.registerArrow}>→</Text>
                                </>
                            )}
                        </Pressable>
                    </View>

                    <View style={styles.separatorContainer}>
                        <View style={styles.separatorLine} />
                        <Text style={styles.separatorText}>OR SIGN UP WITH</Text>
                        <View style={styles.separatorLine} />
                    </View>

                    <Pressable
                        style={({ pressed }) => [
                            styles.googleButton,
                            pressed && styles.buttonPressed,
                        ]}
                        onPress={handleGoogleRegister}
                        accessibilityRole="button"
                    >
                        <Text style={styles.googleIcon}>G</Text>
                        <Text style={styles.googleButtonText}>
                            Continue with Google
                        </Text>
                    </Pressable>

                    <View style={styles.loginContainer}>
                        <Text style={styles.loginText}>Already have an account?</Text>

                        <Link href="/login" asChild>
                            <Pressable>
                                <Text style={styles.loginLink}>Sign in</Text>
                            </Pressable>
                        </Link>
                    </View>

                    <Text style={styles.footer}>
                        YOUR JOURNEY STARTS HERE
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingVertical: 35,
        paddingHorizontal: 20,
    },
    container: {
        width: '100%',
        maxWidth: 440,
        alignSelf: 'center',
    },
    brandContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoMark: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    logoLetter: {
        fontSize: 30,
        fontWeight: '900',
        color: COLORS.background,
    },
    brandName: {
        fontSize: 29,
        fontWeight: '900',
        color: COLORS.primary,
        letterSpacing: -1,
    },
    tagline: {
        color: COLORS.muted,
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 1.8,
        marginTop: 5,
    },
    headingContainer: {
        marginBottom: 24,
    },
    heading: {
        fontSize: 27,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 7,
    },
    description: {
        fontSize: 13,
        color: COLORS.muted,
        lineHeight: 20,
    },
    form: {
        gap: 16,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '700',
    },
    input: {
        minHeight: 52,
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 15,
        color: COLORS.text,
        fontSize: 14,
    },
    passwordContainer: {
        minHeight: 52,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 15,
    },
    passwordInput: {
        flex: 1,
        color: COLORS.text,
        fontSize: 14,
        paddingVertical: 14,
        outlineStyle: 'none',
    } as any,
    showPassword: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
        paddingVertical: 8,
    },
    termsRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        marginTop: 2,
    },
    checkbox: {
        width: 19,
        height: 19,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 1,
    },
    checkboxChecked: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    checkmark: {
        color: COLORS.background,
        fontSize: 13,
        fontWeight: '900',
    },
    termsText: {
        flex: 1,
        color: COLORS.muted,
        fontSize: 11,
        lineHeight: 19,
    },
    termsLink: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    registerButton: {
        minHeight: 53,
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginTop: 3,
    },
    registerButtonText: {
        color: COLORS.background,
        fontSize: 15,
        fontWeight: '800',
    },
    registerArrow: {
        position: 'absolute',
        right: 20,
        color: COLORS.background,
        fontSize: 20,
        fontWeight: '700',
    },
    buttonPressed: {
        opacity: 0.75,
        transform: [{ scale: 0.99 }],
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    separatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        marginVertical: 23,
    },
    separatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    separatorText: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1,
    },
    googleButton: {
        minHeight: 52,
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    googleIcon: {
        color: '#FFFFFF',
        fontSize: 19,
        fontWeight: '900',
    },
    googleButtonText: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: '700',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 26,
    },
    loginText: {
        color: COLORS.muted,
        fontSize: 13,
    },
    loginLink: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '800',
    },
    footer: {
        textAlign: 'center',
        color: '#64748B',
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 2,
        marginTop: 28,
    },
});
