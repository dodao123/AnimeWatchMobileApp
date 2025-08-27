import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, StatusBar, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Login } from '../../Components/AuthComponent/Login';
import { SignIn } from '../../Components/AuthComponent/SignIn';
import { PasswordManager } from '../../Components/AuthComponent/HashPassword';
import { Loading } from '../../Components/OthersComponent/Loading';
import { CustomAlert } from '../../Components/OthersComponent/CustomAlert';
import { useUser } from '../../contexts/UserContext';

interface AuthPageProps {
  onLoginSuccess?: () => void;
  onBackToHome?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess, onBackToHome }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [showLoading, setShowLoading] = useState(false);
  const { login: userLogin } = useUser();
  const [alertState, setAlertState] = useState({
    isVisible: false,
    type: 'success' as 'success' | 'error' | 'warning' | 'info',
    title: '',
    message: '',
    onConfirm: undefined as (() => void) | undefined,
  });

  const showAlert = (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    message: string,
    onConfirm?: () => void
  ) => {
    setAlertState({
      isVisible: true,
      type,
      title,
      message,
      onConfirm,
    });
  };

  const hideAlert = () => {
    setAlertState(prev => ({ ...prev, isVisible: false }));
  };

  const handleLogin = async (email: string, password: string) => {
    setIsLoading(true);
    setShowLoading(true);
    
    try {
      // Sử dụng PasswordManager để đăng nhập
      const result = await PasswordManager.login(email, password);
      
      // Add 2-second delay before showing result
      setTimeout(async () => {
        setShowLoading(false);
        
        if (result.success) {
          // Login to user context (grant VIP status)
          await userLogin(email);
          
          showAlert(
            'success',
            'Login Successful!',
            `Welcome back, ${result.user?.email}! You are now VIP and can access all content.`,
            () => {
              console.log('Login successful for user:', result.user?.email);
              hideAlert();
              // Call onLoginSuccess to redirect to home
              if (onLoginSuccess) {
                onLoginSuccess();
              }
            }
          );
        } else {
          showAlert('error', 'Login Failed', result.message);
        }
        setIsLoading(false);
      }, 2000);
      
    } catch (error) {
      setTimeout(() => {
        setShowLoading(false);
        showAlert('error', 'Login Failed', 'Login failed. Please try again.');
        console.error('Login error:', error);
        setIsLoading(false);
      }, 2000);
    }
  };

  const handleSignUp = async (email: string, password: string, confirmPassword: string) => {
    setIsLoading(true);
    setShowLoading(true);
    
    try {
      // Validate passwords match
      if (password !== confirmPassword) {
        setTimeout(() => {
          setShowLoading(false);
          showAlert('error', 'Password Mismatch', 'Passwords do not match. Please try again.');
          setIsLoading(false);
        }, 2000);
        return;
      }

      // Sử dụng PasswordManager để tạo tài khoản
      const result = await PasswordManager.createAccount(email, password);
      
      // Add 2-second delay before showing result
      setTimeout(() => {
        setShowLoading(false);
        
        if (result.success) {
          showAlert(
            'success',
            'Account Created!',
            `Welcome ${email}! Your account has been created successfully. You can now login with your credentials.`,
            () => {
              console.log('Account created for:', email);
              setIsLoginMode(true); // Switch to login after successful signup
              hideAlert();
            }
          );
        } else {
          showAlert('error', 'Registration Failed', result.message);
        }
        setIsLoading(false);
      }, 2000);
      
    } catch (error) {
      setTimeout(() => {
        setShowLoading(false);
        showAlert('error', 'Registration Failed', 'Sign up failed. Please try again.');
        console.error('Sign up error:', error);
        setIsLoading(false);
      }, 2000);
    }
  };

  const switchToSignUp = () => {
    setIsLoginMode(false);
  };

  const switchToLogin = () => {
    setIsLoginMode(true);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent={true} />
      
      {/* Back Button */}
      {onBackToHome && (
        <SafeAreaView style={styles.backButtonContainer}>
          <TouchableOpacity style={styles.backButton} onPress={onBackToHome}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
            
          </TouchableOpacity>
        </SafeAreaView>
      )}

      {isLoginMode ? (
        <Login
          onLogin={handleLogin}
          onSwitchToSignUp={switchToSignUp}
          isLoading={isLoading}
        />
      ) : (
        <SignIn
          onSignUp={handleSignUp}
          onSwitchToLogin={switchToLogin}
          isLoading={isLoading}
        />
      )}
      
      <Loading 
        isVisible={showLoading} 
        text={isLoginMode ? "Logging in..." : "Creating account..."} 
        variant="orbit" 
      />

      <CustomAlert
        isVisible={alertState.isVisible}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        onClose={hideAlert}
        onConfirm={alertState.onConfirm}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 120,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
