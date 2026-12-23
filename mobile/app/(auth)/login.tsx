
import { useState } from 'react';
import { useRouter, Link } from 'expo-router';
import { authService } from '@src/features/auth/auth.service';
import { tokenStorage } from '@src/features/auth/token-storage';
import { ApiError } from '@src/services/api-client';
import { userService } from '@src/features/user/user.service';

import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

const COLORS = {
    background: '#101827',
    card: '#1C293A',
    primary: '#42D392',
    secondary: '#8B5CF6',
    text: '#F8FAFC',
    muted: '#94A3B8',
    border: '#334155',
    error: '#F87171',
};

export default function LoginScreen() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);


    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert(
                'Missing information',
                'Please enter your email and password.',
            );
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            Alert.alert('Invalid email', 'Please enter a valid email address.');
            return;
        }

        try {
            setIsLoading(true);

            const response = await authService.login({
                email: email.trim().toLowerCase(),
                password,
            });

            await tokenStorage.saveTokens(
                response.accessToken,
                response.refreshToken,
            );

            try {
                await userService.getProfile();
                
                router.replace('/(tabs)');
            } catch (profileError) {
                if (
                    profileError instanceof ApiError &&
                    profileError.status === 404
                ) {

                    router.replace('/(auth)/onboarding');
                    return;
                }

                throw profileError;
            }
        } catch (error) {
            const message =
                error instanceof ApiError
                    ? error.message
                    : 'Unable to connect to FitQuest. Please try again.';

            Alert.alert('Login failed', message);
        } finally {
            setIsLoading(false);
        }
    };



    const handleGoogleLogin = () => {
        Alert.alert(
            'Google Sign-In',
            'Next, we will connect the existing Google authentication flow.',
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
                        <Text style={styles.heading}>Welcome back!</Text>
                        <Text style={styles.description}>
                            Sign in to continue your fitness journey.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email address</Text>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputIcon}>✉</Text>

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
                        </View>

                        <View style={styles.inputGroup}>
                            <View style={styles.passwordLabelRow}>
                                <Text style={styles.label}>Password</Text>

                                <Link href="/forgot-password" asChild>
                                    <Pressable>
                                        <Text style={styles.forgotPassword}>
                                            Forgot password?
                                        </Text>
                                    </Pressable>
                                </Link>
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputIcon}>🔒</Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor={COLORS.muted}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!passwordVisible}
                                    autoCapitalize="none"
                                    autoComplete="current-password"
                                    textContentType="password"
                                    accessibilityLabel="Password"
                                />

                                <Pressable
                                    onPress={() => setPasswordVisible(!passwordVisible)}
                                    hitSlop={10}
                                    accessibilityRole="button"
                                    accessibilityLabel={
                                        passwordVisible ? 'Hide password' : 'Show password'
                                    }
                                >
                                    <Text style={styles.showPassword}>
                                        {passwordVisible ? 'Hide' : 'Show'}
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        <Pressable
                            style={styles.rememberRow}
                            onPress={() => setRememberMe(!rememberMe)}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: rememberMe }}
                        >
                            <View
                                style={[
                                    styles.checkbox,
                                    rememberMe && styles.checkboxChecked,
                                ]}
                            >
                                {rememberMe && (
                                    <Text style={styles.checkmark}>✓</Text>
                                )}
                            </View>

                            <Text style={styles.rememberText}>Remember me</Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.loginButton,
                                pressed && !isLoading && styles.buttonPressed,
                                isLoading && { opacity: 0.7 },
                            ]}
                            onPress={handleLogin}
                            disabled={isLoading}
                            accessibilityRole="button"
                        >
                            <Text style={styles.loginButtonText}>
                                {isLoading ? 'Signing in...' : 'Sign In'}
                            </Text>

                            {!isLoading && (
                                <Text style={styles.loginArrow}>→</Text>
                            )}
                        </Pressable>
                    </View>

                    <View style={styles.separatorContainer}>
                        <View style={styles.separatorLine} />
                        <Text style={styles.separatorText}>OR CONTINUE WITH</Text>
                        <View style={styles.separatorLine} />
                    </View>

                    <Pressable
                        style={({ pressed }) => [
                            styles.googleButton,
                            pressed && styles.buttonPressed,
                        ]}
                        onPress={handleGoogleLogin}
                        accessibilityRole="button"
                    >
                        <Text style={styles.googleIcon}>G</Text>
                        <Text style={styles.googleButtonText}>
                            Continue with Google
                        </Text>
                    </Pressable>

                    <View style={styles.registerContainer}>
                        <Text style={styles.registerText}>
                            Don't have an account?
                        </Text>

                        <Link href="/register" asChild>
                            <Pressable>
                                <Text style={styles.registerLink}>Create account</Text>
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
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    container: {
        width: '100%',
        maxWidth: 440,
        alignSelf: 'center',
    },
    brandContainer: {
        alignItems: 'center',
        marginBottom: 42,
    },
    logoMark: {
        width: 54,
        height: 54,
        borderRadius: 18,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    logoLetter: {
        fontSize: 34,
        fontWeight: '900',
        color: COLORS.background,
    },
    brandName: {
        fontSize: 32,
        fontWeight: '900',
        color: COLORS.primary,
        letterSpacing: -1,
    },
    tagline: {
        color: COLORS.muted,
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 2,
        marginTop: 6,
    },
    headingContainer: {
        marginBottom: 28,
    },
    heading: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 8,
    },
    description: {
        fontSize: 14,
        color: COLORS.muted,
        lineHeight: 21,
    },
    form: {
        gap: 20,
    },
    inputGroup: {
        gap: 9,
    },
    label: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '700',
    },
    inputContainer: {
        minHeight: 54,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 12,
        paddingHorizontal: 15,
    },
    inputIcon: {
        fontSize: 17,
        color: COLORS.muted,
        marginRight: 12,
    },
    input: {
        flex: 1,
        color: COLORS.text,
        fontSize: 14,
        paddingVertical: 15,
        outlineStyle: 'none',
    } as any,
    passwordLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    forgotPassword: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
    },
    showPassword: {
        color: COLORS.primary,
        fontSize: 12,
        fontWeight: '700',
        paddingVertical: 8,
    },
    rememberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: 10,
        marginTop: -4,
    },
    checkbox: {
        width: 19,
        height: 19,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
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
    rememberText: {
        color: COLORS.muted,
        fontSize: 12,
    },
    loginButton: {
        minHeight: 54,
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginTop: 4,
    },
    loginButtonText: {
        color: COLORS.background,
        fontSize: 15,
        fontWeight: '800',
    },
    loginArrow: {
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
    separatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        marginVertical: 27,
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
        minHeight: 54,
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
    registerContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 5,
        marginTop: 30,
    },
    registerText: {
        color: COLORS.muted,
        fontSize: 13,
    },
    registerLink: {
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
        marginTop: 35,
    },
});

