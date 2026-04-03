import "dotenv/config";
import express from "express";
import {
  ButtonStyleTypes,
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from "discord-interactions";
import { getRandomEmoji, DiscordRequest } from "./utils.js";
import { getShuffledOptions, getResult } from "./game.js";

// Create an express app
const app = express();
// Get port, or default to 3000
const PORT = process.env.PORT || 3000;
// To keep track of our active games
const activeGames = {};

/**
 * Interactions endpoint URL where Discord will send HTTP requests
 * Parse request body and verifies incoming requests using discord-interactions package
 */
app.post(
  "/interactions",
  verifyKeyMiddleware(process.env.PUBLIC_KEY),
  async function (req, res) {
    //createPlayCard
    function createPlayCard() {
      return {
        title: "✨ ระบบสุ่มยศเสี่ยงโชค (Rank Gacha)",
        description:
          "พร้อมจะทดสอบแต้มบุญของคุณแล้วหรือยัง? \n" +
          "มาร่วมลุ้นรับ **ยศพิเศษ** ที่จะทำให้คุณโดดเด่นกว่าใครในเซิร์ฟเวอร์!\n\n" +
          "━━━━━━━━━━━━━━━━━━━━━━━━━━━",
        color: 0x7289da, // สี Blurple มาตรฐานของ Discord ที่ดูสบายตา
        fields: [
          {
            name: "👥 สถานะการเล่น",
            value: "```1 ผู้เล่น```",
            inline: true,
          },
          {
            name: "🎲 หมวดหมู่",
            value: "```สุ่มไอเทม/ยศ```",
            inline: true,
          },
          {
            name: "⚡ วิธีการร่วมสนุก",
            value: "คลิกที่ปุ่ม **'เริ่มสุ่มยศ'** ด้านล่างเพื่อดำเนินการ",
            inline: false,
          },
        ],
        image: {
          url: "https://cdn.discordapp.com/attachments/957038874557808690/1489482286239060028/IMG_6034.gif", // ใส่ URL รูปแบนเนอร์สวยๆ จะทำให้ Card ดูเต็มและน่าสนใจขึ้นมาก
        },
        footer: {
          text: "🎮 Discord Rank Activity • ระบบอัตโนมัติ",
          icon_url: "https://i.imgur.com/your-icon.png", // ใส่ไอคอนเล็กๆ ในฟุตเตอร์
        },
        timestamp: new Date().toISOString(),
      };
    }

    // Interaction id, type and data
    const { id, type, data } = req.body;

    /**
     * Handle verification requests
     */
    if (type === InteractionType.PING) {
      return res.send({ type: InteractionResponseType.PONG });
    }

    /**
     * Handle slash command requests
     * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
     */
    if (type === InteractionType.APPLICATION_COMMAND) {
      const { name } = data;

      // "play" command — ปุ่มเปิด Activity
      if (name === "play") {
        return res.send({
          type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
          data: {
            embeds: [createPlayCard()],
            components: [
              {
                type: MessageComponentTypes.ACTION_ROW,
                components: [
                  {
                    type: MessageComponentTypes.BUTTON,
                    style: ButtonStyleTypes.PRIMARY,
                    label: "เปิดสุ่มยศ",
                    custom_id: "launch_activity",
                  },
                ],
              },
            ],
          },
        });
      }

      console.error(`unknown command: ${name}`);
      return res.status(400).json({ error: "unknown command" });
    }

    /**
     * Handle button clicks
     */
    if (type === InteractionType.MESSAGE_COMPONENT) {
      const { custom_id } = data;

      if (custom_id === "launch_activity") {
        return res.send({
          type: InteractionResponseType.LAUNCH_ACTIVITY,
        });
      }
    }

    console.error("unknown interaction type", type);
    return res.status(400).json({ error: "unknown interaction type" });
  },
);

app.listen(PORT, () => {
  console.log("Listening on port", PORT);
});
