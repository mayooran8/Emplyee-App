// src/navigation/AppNavigator.tsx
import React, { useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProjectsScreen from '../screens/ProjectsScreen.tsx';
import { Employee } from '../types';
w
export type RootStackParamList = {
  Login: undefined;
  Profile: { employee: Employee };
  Projects: { employeeId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const [employee, setEmployee] = useState<Employee | null>(null);

  const handleLogin = (loggedInEmployee: Employee) => {
    setEmployee(loggedInEmployee);
  };

  const handleLogout = () => {
    setEmployee(null);
  };

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#f8fafc' },
        }}
      >
        {employee ? (
          <>
            <Stack.Screen name="Profile">
              {(props) => (
                <ProfileScreen
                  {...props}
                  employee={employee}
                  onLogout={handleLogout}
                  onViewProjects={(employeeId) => {
                    props.navigation.navigate('Projects', { employeeId });
                  }}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="Projects" component={ProjectsScreen} />
          </>
        ) : (
          <Stack.Screen name="Login">
            {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
          </Stack.Screen>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;