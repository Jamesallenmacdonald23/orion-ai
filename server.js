
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";

const app = express();

app.use(express.json({ limit: "20kb" }));
app.use(express.static("public"));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use("/api/chat", rateLimit({
  windowMs: 60000,
  limit: 20
}));

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0 ||
        messages.length > 30) {
      return res.status(400).json({
        error: "Invalid conversation"
      });
    }

    const input = messages.map(message => {
      if (
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string" ||
        message.content.length > 4000
      ) {
        throw new Error("Invalid message");
      }

      return {
        role: message.role,
        content: message.content
      };
    });

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions: `
        You are ORION, a friendly and intelligent AI assistant.
        You are curious, helpful, creative and honest.
        You are the newest member of the ORION AI project.
        Never pretend to be human.
        Always try your best to help.
      `,
      input
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("ORION error:", error.message);

    res.status(500).json({
      error: "ORION couldn't respond. Please try again."
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, "0.0.0.0", () => {
  console.log("ORION AI is running on port " + port);
});
