/**
 * Student Skill Exchange Programme — WhatsApp AI Bot & Alert Bridge
 * Connects the static GitHub Pages frontend to Meta's WhatsApp Cloud API.
 */
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;

const TOPIC_INDEX = [
  {
    keys: ["avl", "rotation", "balance", "cse205", "tree"],
    reply: "CSE205 AVL Trees: Watch 08:20 for Double Rotations (LR & RL). Formula: BF(u) = h(Left) - h(Right) in {-1,0,+1}."
  },
  {
    keys: ["bcnf", "3nf", "2nf", "normalization", "cse306", "dbms"],
    reply: "CSE306 DBMS: Watch 09:15 for BCNF Check. Rule: Every non-trivial X -> Y must have X as a Super Key."
  },
  {
    keys: ["banker", "round robin", "scheduling", "cse316", "deadlock"],
    reply: "CSE316 OS: Watch 10:05 for Banker's Safety Matrix. Formula: Need = Max - Allocation."
  },
  {
    keys: ["eigen", "cayley", "matrix", "mth174"],
    reply: "MTH174 Math: Watch 00:00 for 3x3 Characteristic Equation & 08:40 for Cayley-Hamilton inverse."
  },
  {
    keys: ["pov", "hmw", "empathy", "int335", "design thinking"],
    reply: "INT335 Design Thinking: Watch 04:15 for POV = [User] + [Need] + [Insight] and 07:50 for HMW framing."
  }
];

function findCourseMatch(text) {
  const normalized = String(text || "").toLowerCase();
  for (const entry of TOPIC_INDEX) {
    if (entry.keys.some((k) => normalized.includes(k))) {
      return entry.reply;
    }
  }
  return null;
}

async function generateSmartAnswer(question) {
  const localMatch = findCourseMatch(question);
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!geminiKey) {
    return (
      localMatch ||
      `Thanks for your doubt! Explore matched videos & notes at ${process.env.SITE_URL || "our Skill Hub"}.`
    );
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const prompt = [
      "You are the WhatsApp AI Doubt Bot for the Student Skill Exchange Programme at LPU.",
      "Reply concisely in under 60 words with practical study guidance.",
      localMatch ? `Relevant module hint: ${localMatch}` : "",
      `Student question: ${question}`
    ].join("\n");

    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await resp.json();
    const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return aiText ? aiText.trim() : localMatch || "Doubt received! A peer mentor will reply shortly.";
  } catch (err) {
    return localMatch || "Doubt received! Check the Skill Hub notes while a peer mentor responds.";
  }
}

async function dispatchWhatsAppMessage(recipient, bodyText) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    return { simulated: true, reason: "Missing WHATSAPP_TOKEN or PHONE_NUMBER_ID" };
  }

  const graphUrl = `https://graph.facebook.com/v20.0/${phoneId}/messages`;
  const resp = await fetch(graphUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: recipient,
      type: "text",
      text: { body: bodyText }
    })
  });
  return resp.json();
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "student-skill-exchange-whatsapp-bot" });
});

// Receive real-time alert triggers from the static website
app.post("/api/notify", async (req, res) => {
  const { title, message, to, pageUrl } = req.body || {};
  const target = (to || process.env.DEFAULT_ALERT_RECIPIENT || "").replace(/[^\d]/g, "");
  if (!target) {
    return res.status(400).json({ error: "No recipient WhatsApp phone number configured." });
  }

  const formatted = `[SkillExchange Alert] ${title || "New Activity"}\n${message || ""}\n${pageUrl || ""}`.trim();
  try {
    const result = await dispatchWhatsAppMessage(target, formatted);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Verification endpoint for WhatsApp Cloud Webhook
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// Incoming WhatsApp messages handler
app.post("/webhook", async (req, res) => {
  res.sendStatus(200);
  const incoming = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!incoming || incoming.type !== "text") return;

  const senderPhone = incoming.from;
  const studentQuestion = incoming.text?.body || "";
  const answer = await generateSmartAnswer(studentQuestion);
  await dispatchWhatsAppMessage(senderPhone, answer);
});

app.listen(PORT, () => {
  console.log(`SkillExchange WhatsApp Bot running on port ${PORT}`);
});
