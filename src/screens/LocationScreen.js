// screens/LocationScreen.js
import { get, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { database } from "../firebaseConfig";

export default function LocationScreen({ route }) {
  const { code } = route.params;
  const [location, setLocation] = useState({
    latitude: 6.9271,  // default Sri Lanka
    longitude: 79.8612,
  });

  useEffect(() => {
    const fetchLocation = async () => {
      const snapshot = await get(ref(database, `locations/${code}`));
      if (snapshot.exists()) {
        setLocation(snapshot.val());
      }
    };
    fetchLocation();
  }, []);

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker coordinate={location} title="You are here" />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: Dimensions.get("window").width, height: Dimensions.get("window").height },
});
