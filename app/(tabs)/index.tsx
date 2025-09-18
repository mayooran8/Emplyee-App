import { initializeApp } from 'firebase/app';
import { collection, doc, getDoc, getDocs, getFirestore, query, where } from 'firebase/firestore';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Firebase configuration (replace with your actual config)
const firebaseConfig = {
   apiKey: "AIzaSyDukr_KaokN-TuiHG6Mon10NluJ5idqdAc",
  authDomain: "defect-tracker-system.firebaseapp.com",
  projectId: "defect-tracker-system",
  storageBucket: "defect-tracker-system.firebasestorage.app",
  messagingSenderId: "165040568592",
  appId: "1:165040568592:web:7c6cef15b0c90c6197cd95"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const DefectApp = () => {
  const [screen, setScreen] = useState('login'); // 'login', 'dashboard'
  const [employeeId, setEmployeeId] = useState('');
  const [code, setCode] = useState('');
  const [employeeData, setEmployeeData] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!employeeId || !code) {
      Alert.alert('Error', 'Please enter both Employee ID and Code');
      return;
    }

    setLoading(true);
    try {
      // Get employee data
      const employeesRef = collection(db, 'employees');
      const q = query(employeesRef, where('employeeId', '==', employeeId));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        Alert.alert('Error', 'Employee not found');
        setLoading(false);
        return;
      }
      
      const employeeDoc = querySnapshot.docs[0];
      const employee = { id: employeeDoc.id, ...employeeDoc.data() };
      
      // Verify code (password)
      if (employee.password !== code) {
        Alert.alert('Error', 'Invalid code');
        setLoading(false);
        return;
      }
      
      setEmployeeData(employee);
      
      // Get assignments for this employee
      const assignmentsRef = collection(db, 'assignments');
      const assignmentsQuery = query(assignmentsRef, where('employeeId', '==', employee.id));
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      
      const assignmentsData = [];
      for (const assignmentDoc of assignmentsSnapshot.docs) {
        const assignment = { id: assignmentDoc.id, ...assignmentDoc.data() };
        
        // Get project details for each assignment
        if (assignment.projectId) {
          const projectRef = doc(db, 'projects', assignment.projectId);
          const projectSnap = await getDoc(projectRef);
          
          if (projectSnap.exists()) {
            assignment.project = projectSnap.data();
          }
        }
        
        assignmentsData.push(assignment);
      }
      
      setAssignments(assignmentsData);
      setScreen('dashboard');
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Failed to login. Please try again.');
    }
    
    setLoading(false);
  };

  const handleLogout = () => {
    setEmployeeId('');
    setCode('');
    setEmployeeData(null);
    setAssignments([]);
    setScreen('login');
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    
    // If it's a Firestore timestamp
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString();
    }
    
    // If it's already a string
    return timestamp;
  };

  return (
    <View style={styles.container}>
      {screen === 'login' ? (
        <View style={styles.loginContainer}>
          <Text style={styles.title}>DefectApp</Text>
          <Text style={styles.subtitle}>Login to access your assignments</Text>
          
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Employee ID"
              value={employeeId}
              onChangeText={setEmployeeId}
              placeholderTextColor="#999"
            />
            
            <TextInput
              style={styles.input}
              placeholder="Code"
              value={code}
              onChangeText={setCode}
              secureTextEntry
              placeholderTextColor="#999"
            />
            
            <TouchableOpacity 
              style={[styles.button, loading && styles.buttonDisabled]} 
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Logging in...' : 'Login'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.dashboardContainer}>
          <View style={styles.header}>
            <Text style={styles.welcomeText}>Welcome, {employeeData?.name}!</Text>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.sectionTitle}>Your Assignments</Text>
          
          {assignments.length === 0 ? (
            <Text style={styles.noAssignments}>No assignments found</Text>
          ) : (
            <ScrollView style={styles.assignmentsList}>
              {assignments.map((assignment, index) => (
                <View key={index} style={styles.assignmentCard}>
                  <Text style={styles.projectName}>
                    {assignment.project?.name || 'Unknown Project'}
                  </Text>
                  <Text style={styles.role}>Role: {assignment.role}</Text>
                  <Text style={styles.duration}>
                    Duration: {assignment.project?.duration || 'N/A'} days
                  </Text>
                  <Text style={styles.assignedDate}>
                    Assigned: {formatDate(assignment.assignedAt)}
                  </Text>
                  {assignment.project?.description && (
                    <Text style={styles.description}>
                      Description: {assignment.project.description}
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#6a5acd',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: 'white',
    marginBottom: 40,
  },
  form: {
    width: '100%',
    maxWidth: 400,
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#ff6b6b',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#cccccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dashboardContainer: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    backgroundColor: '#ff6b6b',
    padding: 10,
    borderRadius: 5,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  noAssignments: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 50,
  },
  assignmentsList: {
    flex: 1,
  },
  assignmentCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  projectName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6a5acd',
    marginBottom: 5,
  },
  role: {
    fontSize: 16,
    color: '#555',
    marginBottom: 5,
  },
  duration: {
    fontSize: 14,
    color: '#777',
    marginBottom: 5,
  },
  assignedDate: {
    fontSize: 14,
    color: '#777',
    marginBottom: 5,
  },
  description: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 5,
  },
});

export default DefectApp;