
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { Link } from 'expo-router';

const COLORS = {
    background: '#101827',
    card: '#1C293A',
    primary: '#42D392',
    text: '#F8FAFC',
    muted: '#94A3B8',
    border: '#334155',
    error: '#F87171',
};

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = () => {
        setMessage('');
        setError('');

        if (!email.trim()) {
            setError('Please enter your email address.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        // Backend integration will be added in the next step.
        setIsSubmitted(true);
        setMessage(
            'The password reset request interface is ready. We will connect it to the FitQuest Auth Service next.',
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

                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>✉</Text>
                    </View>

                    <View style={styles.headingContainer}>
                        <Text style={styles.heading}>Forgot password?</Text>

                        <Text style={styles.description}>
                            No worries! Enter the email address associated with
                            your account and we will send you a link to reset
                            your password.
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
                                    onChangeText={(value) => {
                                        setEmail(value);
                                        setError('');
                                        setMessage('');
                                        setIsSubmitted(false);
                                    }}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    autoComplete="email"
                                    textContentType="emailAddress"
                                    accessibilityLabel="Email address"
                                />
                            </View>

                            {error ? (
                                <Text style={styles.errorText}>{error}</Text>
                            ) : null}
                        </View>

                        {message ? (
                            <View style={styles.successContainer}>
                                <Text style={styles.successText}>
                                    {message}
                                </Text>
                            </View>
                        ) : null}

                        <Pressable
                            style={({ pressed }) => [
                                styles.submitButton,
                                pressed && styles.buttonPressed,
                                isSubmitted && styles.submittedButton,
                            ]}
                            onPress={handleSubmit}
                            accessibilityRole="button"
                        >
                            <Text style={styles.submitButtonText}>
                                Send Reset Link
                            </Text>
                            <Text style={styles.buttonArrow}>→</Text>
                        </Pressable>
                    </View>

                    <Link href="/login" asChild>
                        <Pressable style={styles.backButton}>
                            <Text style={styles.backArrow}>←</Text>
                            <Text style={styles.backText}>
                                Back to Sign In
                            </Text>
                        </Pressable>
                    </Link>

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
        marginBottom: 45,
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
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: '#42D39218',
        borderWidth: 1,
        borderColor: '#42D39240',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 25,
    },
    icon: {
        fontSize: 29,
        color: COLORS.primary,
    },
    headingContainer: {
        marginBottom: 30,
    },
    heading: {
        fontSize: 28,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 12,
    },
    description: {
        fontSize: 14,
        color: COLORS.muted,
        lineHeight: 22,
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
    errorText: {
        color: COLORS.error,
        fontSize: 12,
        marginTop: 2,
    },
    successContainer: {
        backgroundColor: '#42D39215',
        borderWidth: 1,
        borderColor: '#42D39250',
        borderRadius: 12,
        padding: 14,
    },
    successText: {
        color: COLORS.primary,
        fontSize: 12,
        lineHeight: 19,
    },
    submitButton: {
        minHeight: 54,
        backgroundColor: COLORS.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginTop: 4,
    },
    submittedButton: {
        opacity: 0.85,
    },
    submitButtonText: {
        color: COLORS.background,
        fontSize: 15,
        fontWeight: '800',
    },
    buttonArrow: {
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
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        marginTop: 30,
        paddingVertical: 10,
    },
    backArrow: {
        color: COLORS.primary,
        fontSize: 19,
    },
    backText: {
        color: COLORS.text,
        fontSize: 13,
        fontWeight: '700',
    },
    footer: {
        textAlign: 'center',
        color: '#64748B',
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 2,
        marginTop: 40,
    },
});
