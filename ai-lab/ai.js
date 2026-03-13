import express from "express";
import fetch from "node-fetch"; // Check your node version, if version < 18 => you must install `node-fetch` library

const server = express();
server.use(express.json());

const GEMINI_API_KEY = "YOUR_API_KEY"; // You can register the API key from https://ai.google.dev/gemini-api/docs/api-key?hl=vi

server.post("/comment", async (req, res) => {
  const { text } = req.body;

  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: `Check if this comment is toxic: "${text}"` }],
          },
        ],
        generationConfig: {
          response_mime_type: "application/json",
          response_schema: {
            type: "object",
            properties: {
              toxic: { type: "boolean" },
              reason: { type: "string" },
            },
            required: ["toxic", "reason"],
          },
        },
      }),
    }
  );

  const data = await response.json();

  const result = JSON.parse(
    data.candidates[0].content.parts[0].text
  );

  if (result.toxic) {
    return res.status(400).json({
      message: "Comment rejected",
      reason: result.reason,
    });
  }

  res.status(201).json({
    message: "Comment accepted",
    text,
  });
});

server.listen(8000);