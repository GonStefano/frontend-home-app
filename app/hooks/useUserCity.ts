import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export function useUserCity() {
  const [city, setCity] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permiso de localización denegado');
          setCity('Madrid'); 
          setIsLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        
        let geocode = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });

        if (geocode.length > 0) {
          const foundCity = geocode[0].city || geocode[0].subregion || 'Madrid';
          setCity(foundCity);
        }
      } catch (error) {
        setErrorMsg('Error al obtener la ubicación');
        setCity('Madrid'); 
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  return { city, isLoading, errorMsg };
}