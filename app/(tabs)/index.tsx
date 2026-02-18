import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Button, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './src/store';
import { fetchWeather } from './features/weather/weatherSlice';
import type { RootState, AppDispatch } from './src/store';
import * as Location from 'expo-location';

const lightTheme = {
  background: '#fff6e4',
  card: '#ffe7b8',
  forecastCard: '#ffe7b8',
  textPrimary: '#000000',
  textSecondary: '#000000',
  inputBackground: '#ffffff',
  borderColor: '#ffffff',
};

const darkTheme = {
  background: '#272727',
  card: '#1f1f1f',
  forecastCard: '#1f1f1f',
  textPrimary: '#ffffff',
  textSecondary: '#ffffff',
  inputBackground: '#424242',
  borderColor: '#000000',
};

async function getUserCity(): Promise<string | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;
  const location = await Location.getCurrentPositionAsync({});
  const { latitude, longitude } = location.coords;
  return `${latitude},${longitude}`; 
}


function MainApp() {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.weather
  );

  const [city, setCity] = useState('Torrevieja');
  const [days, setDays] = useState(1);

  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : lightTheme;

 useEffect(() => {
  (async () => {
    const coords = await getUserCity();
    if (coords) {
      dispatch(fetchWeather({ city: coords, days: 1 }));
    } else {
      dispatch(fetchWeather({ city: 'Torrevieja', days: 1 }));
    }
  })();
}, []);

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>
  Mini Weather App
</Text>

      {/* переключення теми */}
      
    <TouchableOpacity
      style={{
        backgroundColor: '#ffffff',
        padding: 10,
        borderRadius: 12,
        marginBottom: 10,
      }}
      onPress={() => setIsDark(prev => !prev)}
    >
      <Text style={{ color: 'black', textAlign: 'center', fontWeight: 'bold' }}>
        Switch Theme
      </Text>
    </TouchableOpacity>
      

      {/* пошук міста */}
      <TextInput
        placeholder="Enter city..."
        value={city}
        onChangeText={setCity}
        style={[
          styles.input,
          { backgroundColor: theme.inputBackground, borderColor: theme.borderColor, color: theme.textSecondary },
        ]}
      />

      <View style={styles.buttonRow}>
        <Button
          title="Search"
          onPress={() => dispatch(fetchWeather({ city, days }))}
        />
      </View>

      {/* різні дні */}
      <View style={styles.daysContainer}>
        {[1, 3, 7, 14].map(day => (
          <View key={day} style={styles.dayButton}>
            <Button
              title={`${day} day`}
              onPress={() => {
                setDays(day);
                dispatch(fetchWeather({ city, days: day }));
              }}
            />
          </View>
        ))}
      </View>

      {loading && <Text style={styles.info}>Loading...</Text>}
      {error && <Text style={styles.error}>Error: {error}</Text>}

      {/* карта з погодою. */}
      {data && (
        <View style={styles.weatherContainer}>
          <View style={[styles.currentCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.city, { color: theme.textPrimary }]}>{data.location.name}</Text>
            <Text style={[styles.temp, { color: theme.textPrimary }]}>{data.current.temp_c}°C</Text>
            <Text style={[styles.condition, { color: theme.textPrimary }]}>{data.current.condition.text}</Text>
            <Text style={{ color: theme.textPrimary }}>💧 Humidity: {data.current.humidity}%</Text>
            <Text style={{ color: theme.textPrimary }}>💨 Wind: {data.current.wind_kph} kph</Text>
          </View>

          {days > 1 &&
            data.forecast.forecastday.map((day: any) => (
              <View key={day.date} style={[styles.forecastCard, { backgroundColor: theme.forecastCard }]}>
                  <Text style={styles.date}>{day.date}</Text>
                  <Text>Max: {day.day.maxtemp_c}°C</Text>
                  <Text>Min: {day.day.mintemp_c}°C</Text>
                  <Text>Condition: {day.day.condition.text}</Text>
              </View>
            ))}
        </View>
      )}
    </ScrollView>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <MainApp />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    width: 250,
    marginBottom: 10,
  },
  buttonRow: {
    marginBottom: 10,
  },
  buttonSwitch:{
    marginBottom:20,
  },
  daysContainer: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  dayButton: {
    marginHorizontal: 5,
  },
  weatherContainer: {
    width: '100%',
    marginTop: 20,
    alignItems: 'center',
  },
  currentCard: {
    width: '90%',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  city: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  temp: {
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 5,
  },
  condition: {
    fontSize: 18,
    marginBottom: 5,
  },
  forecastCard: {
    width: '85%',
    padding: 15,
    borderRadius: 12,
    marginVertical: 7,
    alignItems: 'center',
  },
  date: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  info: {
    marginTop: 10,
  },
  error: {
    marginTop: 10,
    color: 'red',
  },
});
