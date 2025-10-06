// src/app/api/weather/route.ts

// ✨💻(•ω•)💻✨ 最終修正：このルートは常にリクエスト時に動的に実行されることを明示する！
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const lat = searchParams.get("lat");
    const lon = searchParams.get("lon");

    // next.config.jsから注入された環境変数を取得！
    const apiKey = process.env.OPEN_WEATHER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "環境変数 OPEN_WEATHER_API_KEY が取得できませんでした。" },
        { status: 500 }
      );
    }

    if (!lat || !lon) {
      return NextResponse.json(
        { error: "現在地の緯度経度が指定されていません。" },
        { status: 400 }
      );
    }

    // 💡 OpenWeatherAPI URLを組み立て！ (天気情報のみの取得に徹する)
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=ja`;

    // サーバー側で外部APIを叩く！
    const response = await fetch(weatherUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        {
          error:
            errorData.message ||
            `OpenWeather APIからのエラー: ${response.statusText}`,
          status: response.status,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("API Routeで予期せぬエラーが発生:", error);
    return NextResponse.json(
      { error: "サーバー内部エラーが発生しました。" },
      { status: 500 }
    );
  }
}
