// src/app/page.tsx
// 💡 Server Component のまま！

import WeatherClient from "@/components/WeatherClient";

export default function Home() {
  return (
    // Client Component をここでレンダリングする
    <WeatherClient />
  );
}
