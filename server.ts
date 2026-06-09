import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set limits for base64 image streams
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ extended: true, limit: "15mb" }));

  // Helper lazy init for GoogleGenAI to handle missing API keys gracefully at module load
  let aiClient: GoogleGenAI | null = null;
  function getAiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is required. Please set it in AI Studio Secrets.");
      }
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
    return aiClient;
  }

  // API: Analyze sports screenshot using Google GenAI SDK
  app.post("/api/analyze-steps", async (req, res) => {
    try {
      const { image, mimeType, userApiKey } = req.body;
      if (!image || !mimeType) {
        return res.status(400).json({ error: "Missing image base64 data or mimeType" });
      }

      // Initialize GenAI client using the custom user API key.
      // Host default falls back are intentionally disabled as per user request.
      if (!userApiKey || userApiKey.trim() === "") {
        return res.status(401).json({ 
          error: "本系統已設定為「金鑰自備模式」，請至上方「客製化 Gemini API 金鑰」欄位輸入或貼上您申請的免費金鑰 (API Key)，即可即時啟用截圖 AI 辨識功能！" 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: userApiKey.trim(),
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const systemInstruction = 
        "你是一個完全即時、嚴謹的運動數據分析器，專精於從用戶上傳的穿戴裝置（智慧手錶、手環、手機 App）的健走/運動截圖中，『提取真實的可視數據』。\n\n" +
        "請遵循以下最高指導原則：\n" +
        "1. 你的輸出格式必須是嚴格的 JSON，且完全符合指定的 JSON Schema，不可以包含任何 Markdown 標記（如 ```json）或額外的說明文字。\n" +
        "2. 嚴厲禁止任何自行編造或假數據生成行為！如果上傳的圖片顯然不是健走、運動、計步或手環截圖，或者畫面上根本沒有可辨識的步數數字，請直接返回 steps = -1，date = ''，並在 reason 中說明原因。絕對不能為了滿足 Schema 而隨意生成或編造數字！\n" +
        "3. 『步數 (steps)』偵測：\n" +
        "   - 步數通常是截圖中字體最大、最醒目、且位於中央的數字。它通常會緊鄰「步」、「steps」、「今天」或鞋子、火焰圖示。\n" +
        "   - 必須排除其他干擾數字：如卡路里 (kcal/Cal/千卡)、步行距離 (km/公里/mi/英里/百米)、活動時間 (分鐘/mins/hr)、心率 (bpm)、爬升高度等。\n" +
        "   - 提取的步數必須是純整數（Integer）。\n" +
        "4. 『日期 (date)』偵測：\n" +
        "   - 尋找畫面中的日期標記（例如 May 2, 2026, 或 05/26 ）。如果畫面顯示「今天」、「昨日」或只有星期，請結合當前上下文推算。當前時間上下文為: 2026-06-09。\n" +
        "   - 若截圖上完全找不到日期，或只有時間（例如 11:15），請在可辨識步數的前提下預設使用2026年，並將格式統一化為 'YYYY-MM-DD'（例如 2026-06-09）。若日期與時間都找不到，請返回 date = ''。";

      const promptText = "請仔細讀取這張運動數據截圖，提取今日的行走步數與對應的日期。如果不屬於運動截圖或者找不到對應數據，請如實將 steps 設為 -1，絕對不要捏造或生成任何假數據！";

      // Execute Gemini model using gemini-3.5-flash
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: {
          parts: [
            {
              inlineData: {
                data: image,
                mimeType: mimeType
              }
            },
            {
              text: promptText
            }
          ]
        },
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              steps: {
                type: Type.INTEGER,
                description: "真實辨識出來的當日健走總步數。如果真的找不到任何步數或該圖片並非運動/計步截圖，請務必返回 -1，絕對不能捏造！"
              },
              date: {
                type: Type.STRING,
                description: "對應的記錄日期，格式為 YYYY-MM-DD。如果找不到日期或圖片不符，請返回空字串 ''，絕對不能編造！"
              },
              reason: {
                type: Type.STRING,
                description: "說明提取成功或辨識失敗的原因與依據。"
              }
            },
            required: ["steps", "date", "reason"]
          }
        }
      });

      const textOutput = response.text;
      if (!textOutput) {
        return res.status(500).json({ error: "Gemini did not return any readable content." });
      }

      // Robustly parse JSON: strip potential markdown codeblocks if they are mistakenly emitted
      let cleanedText = textOutput.trim();
      if (cleanedText.startsWith("```json")) {
        cleanedText = cleanedText.slice(7);
      } else if (cleanedText.startsWith("```")) {
        cleanedText = cleanedText.slice(3);
      }
      if (cleanedText.endsWith("```")) {
        cleanedText = cleanedText.slice(0, -3);
      }
      cleanedText = cleanedText.trim();

      const resultData = JSON.parse(cleanedText);
      return res.json(resultData);

    } catch (error: any) {
      console.error("Error during image analysis:", error);
      return res.status(500).json({
        error: error.message || "Internal Server Error during step extraction analysis."
      });
    }
  });

  // Serve static assets or mount Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT} under ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
