// screens/LoginScreen.js
import { get, ref } from "firebase/database";
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { database } from "../firebaseConfig";

export default function LoginScreen({ navigation }) {
  const [code, setCode] = useState("");

  const handleLogin = async () => {
    if (code.length !== 4) {
      Alert.alert("Error", "Code must be 4 digits");
      return;
    }

    try {
      const snapshot = await get(ref(database, `employees/${code}`));
      if (snapshot.exists()) {
        navigation.replace("Profile", { code });
      } else {
        Alert.alert("Error", "Invalid Code");
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "Something went wrong");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Employee Login</Text>
      <TextInput
        style={styles.input}
        keyboardType="number-pad"
        maxLength={4}
        placeholder="Enter 4-digit code"
        value={code}
        onChangeText={setCode}
      />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f0f4f7" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20, color:"#1e3d59" },
  input: { width: "60%", padding: 10, borderWidth: 1, borderRadius: 8, borderColor:"#1e3d59", marginBottom: 20, textAlign:"center", fontSize:18 },
  button: { backgroundColor: "#1e3d59", padding: 12, borderRadius: 8, width:"60%", alignItems:"center" },
  buttonText: { color: "#fff", fontSize: 18, fontWeight:"bold" }
});
