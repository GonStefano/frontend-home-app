export interface WeatherToday {
  ciudad: string;
  temperatura: number;
  descripcion: string;
  humedad: number;
  precipitacion: number;
}

export interface WeatherHour {
  hora: string;
  temperatura: number;
  descripcion: string;
  probabilidadLluvia: number;
  precipitacion: number;
}