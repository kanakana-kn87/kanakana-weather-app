import type { NextConfig } from "next";
import fs from "fs";
import path from "path";
// 💡 Handlebarsをインポート (npm install handlebars --save-dev が必要)
import Handlebars from "handlebars";
import toml from "toml";

const NEXT_DEV_URL = process.env.NEXT_DEV_URL || "http://localhost:3000";
const NEU_CONFIG_PATH = path.resolve(process.cwd(), "neutralino.config.json");
const TEMPLATE_PATH = path.resolve(process.cwd(), "neutralino.config.json.hbs");

// --- Handlebarsによる neutralino.config.json 生成ロジック ---
try {
  const configSource = fs.readFileSync(
    path.resolve(process.cwd(), "config/cofig.toml"),
    "utf-8"
  );
  const config = toml.parse(configSource);
  // 1. テンプレートの読み込み
  const templateSource = fs.readFileSync(TEMPLATE_PATH, "utf-8");
  const template = Handlebars.compile(templateSource);

  // 2. データをテンプレートに渡し、JSONを生成
  const output = template({ title: config.app.title });

  // 3. ファイルを書き出す
  fs.writeFileSync(NEU_CONFIG_PATH, output.trim(), "utf-8");

  console.log(
    `[Next.js/Handlebars] ✅ neutralino.config.json を ${NEXT_DEV_URL} で自動生成しました。`
  );
} catch (error) {
  console.error("[Next.js/Handlebars] 🚨 設定ファイル生成中にエラー:", error);
}

const nextConfig: NextConfig = {
  env: {
    OPEN_WEATHER_API_KEY: process.env.OPEN_WEATHER_API_KEY,
  },
  /* config options here */
};

export default nextConfig;
