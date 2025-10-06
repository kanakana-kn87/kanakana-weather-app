// src/components/WeatherClient.tsx

"use client";

import { useEffect, useState } from "react";
// 🚨 かなかなのこだわり：型情報なので .d.ts でインポート！
import type { OpenWeatherData } from "@/types/OpenWeather.d.ts";

// ==========================================================
// 1. IPアドレスから緯度経度を取得する専用API関数 (ip-api.com)
// ==========================================================
const getIpLocation = async () => {
  try {
    // IPアドレスから緯度経度だけを取得する専用URL！
    const response = await fetch("http://ip-api.com/json/?fields=lat,lon");
    if (!response.ok) throw new Error("IP API failed");

    const data = await response.json();

    if (data.lat && data.lon) {
      console.log("IPアドレスから位置情報取得成功！");
      return { lat: data.lat, lon: data.lon };
    }
  } catch (error) {
    console.error(
      "IPアドレスからの取得に失敗しました。東京へフォールバック。",
      error
    );
  }

  // 最終手段として東京を返す (究極の安全策)
  return { lat: 35.6895, lon: 139.6917 };
};

// ==========================================================
// 2. 緯度経度から地名を取得する専用API関数 (Nominatim: 逆ジオコーディング)
// ==========================================================
const getCityName = async (lat: number, lon: number) => {
  try {
    // ✨ 逆ジオコーディング専用API (Nominatim)
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`;

    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Geocoding API failed");

    const data = await response.json();

    // 🚨 抽出ロジック：都市名を取得するための論理的な順番
    const city =
      data.address.city ||
      data.address.town ||
      data.address.village ||
      data.address.county ||
      data.address.country;

    return city ? `${city}` : "不明な地域";
  } catch (error) {
    console.error("地名取得専用APIからの取得に失敗しました:", error);
    return "不明な地域"; // 失敗したらデフォルト値を返す
  }
};

const WeatherClient = () => {
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(
    null
  );
  const [weatherData, setWeatherData] = useState<OpenWeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. 起動時と位置情報取得
  useEffect(() => {
    if (typeof Neutralino !== "undefined") {
      Neutralino.window.setTitle("かなかなの現在地天気予報アプリ！☀️");
    }

    const getGeoLocation = async () => {
      if (typeof Neutralino === "undefined") {
        const ipGeo = await getIpLocation();
        setLocation(ipGeo);
        return;
      }

      try {
        // 1. ✨ NeutralinoのネイティブAPIを最優先で試す！(5秒でタイムアウトのフリーズ回避策！)
        const geo = await Promise.race([
          Neutralino.computer.getGeolocation(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Geolocation timeout")), 5000)
          ),
        ]);

        // 成功時の処理
        if (geo && typeof geo === "object" && "latitude" in geo) {
          setLocation({ lat: geo.latitude, lon: geo.longitude });
          console.log("現在地取得成功！😂😂😂", geo);
        } else {
          throw new Error("Geolocation failed with unknown response.");
        }
      } catch (error) {
        // 2. 🚨 失敗したら、次にIPアドレスAPIを使う！
        console.error(
          "現在地の取得に失敗、またはタイムアウトしました。IP APIへフォールバック:",
          error
        );

        const ipGeo = await getIpLocation();
        setLocation(ipGeo);
      }
    };

    getGeoLocation();
  }, []); // 最初の起動時だけ実行

  // 2. locationが変わったら天気データを取得
  useEffect(() => {
    if (!location) {
      return;
    }

    const fetchWeather = async () => {
      setLoading(true);

      // 1. ✨💻(•ω•)💻✨ 座標から地名を取得する専用APIを実行！
      const resolvedCity = await getCityName(location.lat, location.lon);

      // 2. ☀️ 天気情報APIへ問い合わせ (地名は不要！座標だけ！)
      const url = `/api/weather?lat=${location.lat}&lon=${location.lon}`;

      try {
        const response = await fetch(url);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || `天気データの取得に失敗しました！`
          );
        }

        const data: OpenWeatherData = await response.json();

        // OpenWeatherが返す地名（data.name）を、専用APIの地名で上書きする！
        setWeatherData({ ...data, name: resolvedCity });

        console.log("天気データ取得成功！😂😂😂", {
          ...data,
          name: resolvedCity,
        });
      } catch (error) {
        console.error("天気データの取得に失敗しました:", error);
        setWeatherData({ error: (error as Error).message } as OpenWeatherData); // エラー情報をセット
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [location]); // location stateが変わるたびに実行！

  // UIの表示
  if (loading) {
    return (
      <main
        style={{
          padding: "20px",
          fontFamily: "sans-serif",
          textAlign: "center",
        }}
      >
        <p>現在地と天気情報を取得中だよ...📡☀️</p>
      </main>
    );
  }

  // 💡 早期リターンで null や error をチェック！
  if (!weatherData || weatherData.error) {
    return (
      <main
        style={{
          padding: "20px",
          fontFamily: "sans-serif",
          textAlign: "center",
        }}
      >
        <h2>😭 エラーが発生しました 😭</h2>
        <p>現在地が取得できなかったか、APIエラーだよ。</p>
        <p style={{ color: "red" }}>
          詳細: {weatherData?.error || "位置情報が取得できませんでした。"}
        </p>
      </main>
    );
  }

  // ✨💻(•ω•)💻✨ データがあれば表示！
  return (
    <main style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>{weatherData.name} のリアルタイム天気</h1>
      <p>今の気温: **{weatherData.main.temp}℃**</p>
      <p>天気: **{weatherData.weather[0].description}**</p>
      <p>湿度: {weatherData.main.humidity}%</p>
    </main>
  );
};

export default WeatherClient;
