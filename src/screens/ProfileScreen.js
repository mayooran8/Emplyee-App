// screens/ProfileScreen.js
import { get, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { database } from "../firebaseConfig";

export default function ProfileScreen({ navigation, route }) {
  const { code } = route.params;
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      const snapshot = await get(ref(database, `employees/${code}`));
      if (snapshot.exists()) setEmployee(snapshot.val());
    };
    fetchData();
  }, []);

  if (!employee) return <Text>Loading...</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome {employee.name}</Text>
      <Text>Email: {employee.email}</Text>
      <Text>Department: {employee.department}</Text>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("Projects", { code })}>
        <Text style={styles.buttonText}>My Projects</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate("Location", { code })}>
        <Text style={styles.buttonText}>Live Location</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:20, backgroundColor:"#f0f4f7" },
  title: { fontSize:28, fontWeight:"bold", color:"#1e3d59", marginBottom:20 },
  button: { backgroundColor:"#1e3d59", padding:12, borderRadius:8, marginTop:15, alignItems:"center" },
  buttonText:{ color:"#fff", fontWeight:"bold", fontSize:16 }
});
