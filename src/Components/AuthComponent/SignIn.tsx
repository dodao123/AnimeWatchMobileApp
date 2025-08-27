import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';

interface SignInProps {
  onSignUp: (email: string, password: string, confirmPassword: string) => void;
  onSwitchToLogin: () => void;
  onBack?: () => void;
  isLoading?: boolean;
}

const { width } = Dimensions.get('window');

export const SignIn: React.FC<SignInProps> = ({ onSignUp, onSwitchToLogin, onBack, isLoading = false }) => {
  const [isDark, setIsDark] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validateForm = () => {
    const newErrors: {
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};
    
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!password.trim()) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = () => {
    if (validateForm()) {
      onSignUp(email, password, confirmPassword);
    }
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  const currentStyles = isDark ? darkStyles : lightStyles;

  return (
    <View style={[styles.container, currentStyles.container]}>
      {/* Background decorative elements */}
      <View style={styles.backgroundDecoration}>
        <View style={[styles.decorativeCircle1, currentStyles.decorativeCircle1]} />
        <View style={[styles.decorativeCircle2, currentStyles.decorativeCircle2]} />
      </View>

      <View style={[styles.card, currentStyles.card]}>
        {/* Back Button */}
        {onBack && (
          <TouchableOpacity
            style={[styles.backButton, currentStyles.backButton]}
            onPress={onBack}
          >
            <Text style={[styles.backButtonText, currentStyles.backButtonText]}>
              ← Back to Home
            </Text>
          </TouchableOpacity>
        )}

        {/* Theme Toggle */}
        <TouchableOpacity
          style={[styles.themeToggle, currentStyles.themeToggle]}
          onPress={toggleTheme}
        >
          <Text style={[styles.themeToggleText, currentStyles.themeToggleText]}>
            {isDark ? '☀️' : '🌙'}
          </Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoOuter}>
              <View style={styles.logoInner} />
            </View>
          </View>
          <Text style={[styles.title, currentStyles.title]}>Create Account</Text>
          <Text style={[styles.subtitle, currentStyles.subtitle]}>Sign up to get started</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Text style={[styles.inputIcon, currentStyles.inputIcon]}>📧</Text>
              <TextInput
                style={[styles.input, currentStyles.input, errors.email && styles.inputError]}
                placeholder="Email"
                placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!isLoading}
              />
            </View>
            {errors.email && (
              <Text style={styles.errorText}>{errors.email}</Text>
            )}
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Text style={[styles.inputIcon, currentStyles.inputIcon]}>🔒</Text>
              <TextInput
                style={[styles.input, currentStyles.input, errors.password && styles.inputError]}
                placeholder="Password"
                placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text style={[styles.passwordToggleText, currentStyles.inputIcon]}>
                  {showPassword ? '🙈' : '👁️'}
                </Text>
              </TouchableOpacity>
            </View>
            {errors.password && (
              <Text style={styles.errorText}>{errors.password}</Text>
            )}
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <Text style={[styles.inputIcon, currentStyles.inputIcon]}>🔐</Text>
              <TextInput
                style={[styles.input, currentStyles.input, errors.confirmPassword && styles.inputError]}
                placeholder="Confirm Password"
                placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                editable={!isLoading}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Text style={[styles.passwordToggleText, currentStyles.inputIcon]}>
                  {showConfirmPassword ? '🙈' : '👁️'}
                </Text>
              </TouchableOpacity>
            </View>
            {errors.confirmPassword && (
              <Text style={styles.errorText}>{errors.confirmPassword}</Text>
            )}
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity
            style={[styles.signUpButton, isLoading && styles.buttonDisabled]}
            onPress={handleSignUp}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#fff" size="small" />
                <Text style={styles.loadingText}>Creating account...</Text>
              </View>
            ) : (
              <Text style={styles.signUpButtonText}>Sign Up</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <TouchableOpacity
            style={styles.switchButton}
            onPress={onSwitchToLogin}
            disabled={isLoading}
          >
            <Text style={[styles.switchText, currentStyles.subtitle]}>
              Already have an account?{' '}
              <Text style={styles.switchTextBold}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>

        {/* Bottom decorative line */}
        <View style={styles.bottomLine} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backgroundDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -160,
    right: -160,
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.1,
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -160,
    left: -160,
    width: 320,
    height: 320,
    borderRadius: 160,
    opacity: 0.1,
  },
  card: {
    width: width - 40,
    maxWidth: 400,
    borderRadius: 24,
    padding: 0,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    overflow: 'hidden',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    zIndex: 1000,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderWidth: 1,
    minWidth: 120,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  themeToggle: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  themeToggleText: {
    fontSize: 20,
  },
  header: {
    alignItems: 'center',
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 32,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoOuter: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#F97316', // Orange for consistency
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#F97316',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  logoInner: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  form: {
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    fontSize: 20,
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: 56,
    paddingLeft: 52,
    paddingRight: 16,
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  passwordToggle: {
    position: 'absolute',
    right: 16,
    padding: 4,
  },
  passwordToggleText: {
    fontSize: 18,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  signUpButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F97316', // Orange for consistency
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#F97316',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  signUpButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 32,
    alignItems: 'center',
  },
  switchText: {
    fontSize: 14,
    textAlign: 'center',
  },
  switchTextBold: {
    fontWeight: 'bold',
    color: '#F97316',
  },
  bottomLine: {
    height: 4,
    backgroundColor: '#F97316', // Orange for consistency
  },
});

const lightStyles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF7ED', // Orange background for consistency
  },
  decorativeCircle1: {
    backgroundColor: '#F97316',
  },
  decorativeCircle2: {
    backgroundColor: '#3B82F6',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  themeToggle: {
    backgroundColor: '#F3F4F6',
  },
  themeToggleText: {
    color: '#6B7280',
  },
  backButton: {
    backgroundColor: '#F97316',
    borderColor: '#EA580C',
  },
  backButtonText: {
    color: '#FFFFFF',
  },
  title: {
    color: '#1F2937',
  },
  subtitle: {
    color: '#6B7280',
  },
  inputIcon: {
    color: '#6B7280',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderColor: '#E5E7EB',
    color: '#1F2937',
  },
});

const darkStyles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A', // Dark background for consistency
  },
  decorativeCircle1: {
    backgroundColor: '#F97316',
  },
  decorativeCircle2: {
    backgroundColor: '#8B5CF6',
  },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
  },
  themeToggle: {
    backgroundColor: '#374151',
  },
  themeToggleText: {
    color: '#D1D5DB',
  },
  backButton: {
    backgroundColor: '#3B82F6',
    borderColor: '#2563EB',
  },
  backButtonText: {
    color: '#FFFFFF',
  },
  title: {
    color: '#FFFFFF',
  },
  subtitle: {
    color: '#D1D5DB',
  },
  inputIcon: {
    color: '#D1D5DB',
  },
  input: {
    backgroundColor: 'rgba(55, 65, 81, 0.8)',
    borderColor: '#4B5563',
    color: '#FFFFFF',
  },
});
