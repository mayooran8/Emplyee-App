// screens/ProjectsScreen.js
import { get, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { database } from "../firebaseConfig";

export default function ProjectsScreen({ route }) {
  const { code } = route.params;
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const fetchProjects = async () => {
      const snapshot = await get(ref(database, `assignments/${code}`));
      if (snapshot.exists()) setProjects(Object.values(snapshot.val()));
    };
    fetchProjects();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Projects</Text>
      <FlatList
        data={projects}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.projectName}>{item.name}</Text>
            <Text>Status: {item.status}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:20, backgroundColor:"#f0f4f7" },
  title: { fontSize:28, fontWeight:"bold", color:"#1e3d59", marginBottom:15 },
  card: { backgroundColor:"#fff", padding:15, borderRadius:10, marginBottom:10, shadowColor:"#000", shadowOpacity:0.1, shadowOffset:{width:0,height:2}, shadowRadius:5 },
  projectName: { fontWeight:"bold", fontSize:18, marginBottom:5 }
});
