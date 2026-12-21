import { GoogleGenAI } from "@google/genai";
import fs from "fs";

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL_ID = process.env.CHANNEL_ID;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

async function runAgent() {
  console.log("Channel check ho raha hai...");

  const ytUrl = `https://www.googleapis.com/youtube/v3/search?key=${YOUTUBE_API_KEY}&channelId=${CHANNEL_ID}&part=snippet,id&order=date&maxResults=10&type=video`;
  const ytRes = await fetch(ytUrl);
  const ytData = await ytRes.json();

  let prompt = "";
  const count = ytData.items ? ytData.items.length : 0;

  if (count === 0) {
    console.log("Naya channel detect hua hai! Launch plan ban raha hai...\n");
    prompt = `Tum mere YouTube channel ke AI manager ho. Mera channel bilkul naya hai aur abhi koi video upload nahi hui.
    
    Mera niche hai: Faceless true-crime, dark mysteries, horror, aur real-life incidents (Urdu/Hindi/English YouTube Shorts aur documentaries).
    
    Mujhe seedhe aur actionable Roman Urdu mein yeh bana kar do:
    1. Pehli 5 viral-ready Shorts/video topics aur unke catchy titles.
    2. Har video ke liye pehle 3 seconds ka powerful hook (jo viewer ko rok le).
    3. Channel ki growth aur consistency ke liye pehle 30 din ka simple action plan.`;
  } else {
    const videoList = ytData.items
      .map((v, i) => `${i + 1}. Title: ${v.snippet.title} | Date: ${v.snippet.publishedAt.slice(0, 10)}`)
      .join("\n");

    console.log(`${count} videos milin! AI Manager analysis kar raha hai...\n`);
    prompt = `Tum mere YouTube channel ke AI manager ho. Yeh meri latest ${count} videos hain:\n\n${videoList}\n\nInhein dekh kar mujhe seedhe aur actionable Roman Urdu mein yeh batao:\n1. Mere channel ki current direction/strength kya hai.\n2. Agli 3 videos ke liye viral-ready titles aur short hooks.\n3. Titles aur topics mein kya behtari karni chahiye.`;
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  const date = new Date().toISOString().slice(0, 10);
  const output = `=== YT AI MANAGER REPORT (${date}) ===\n\n${response.text}\n`;

  console.log(output);
  fs.writeFileSync("plan.txt", output, "utf-8");
  console.log("Report plan.txt mein save ho gayi!");
}

runAgent();
