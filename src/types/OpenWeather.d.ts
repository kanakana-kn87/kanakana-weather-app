// 💡 これだけでも 'any' のエラーは消えるよ！
export interface OpenWeatherData {
  name: string;
  main: {
    temp: number;
    humidity: number;
  };
  weather: Array<{
    description: string;
  }>;
  error?: string;
}
