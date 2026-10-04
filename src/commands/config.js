const { SlashCommandBuilder } = require("discord.js");
const { FEATURES, FEATURE_BY_KEY } = require("../config");
const logger = require("../utils/logger");

// feature 選択肢（各機能 + 全機能を一括操作する "all"）
const FEATURE_CHOICES = [
  ...FEATURES.map((f) => ({ name: f.key, value: f.key })),
  { name: "all", value: "all" },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName("config")
    .setDescription("Manage or view bot feature settings.")
    .addStringOption((option) =>
      option
        .setName("feature")
        .setDescription(
          "The feature to configure (omit to view current status).",
        )
        .setRequired(false)
        .addChoices(...FEATURE_CHOICES),
    )
    .addStringOption((option) =>
      option
        .setName("status")
        .setDescription("The status to set: on or off.")
        .setRequired(false)
        .addChoices({ name: "on", value: "on" }, { name: "off", value: "off" }),
    ),

  /**
   * Execute the command
   * @param {Interaction} interaction - The interaction object
   * @param {Object} state - The bot state object
   */
  async execute(interaction, state) {
    logger.info(
      `[config] コマンド実行開始: feature=${interaction.options.getString(
        "feature",
      )}, status=${interaction.options.getString("status")}`,
    );

    try {
      const feature = interaction.options.getString("feature");
      const status = interaction.options.getString("status");

      // Verify state object
      if (!state) {
        logger.error("[config] state オブジェクトが未定義です");
        throw new Error("Internal State Error");
      }

      // If no feature or no status, show current status list
      if (!feature || !status) {
        logger.info("[config] ステータス一覧を表示します");
        const statusMessage = [
          "**Current Bot Status:**",
          ...FEATURES.map(
            (f) => `${f.key}: ${state[f.stateKey] ? "on" : "off"}`,
          ),
          "",
          "*To change settings, use `/config feature:[feature] status:[on/off]`*",
          "*Use `feature:all` to toggle every feature at once.*",
        ].join("\n");

        await interaction.reply({
          content: statusMessage,
          ephemeral: true,
        });
        return;
      }

      const enabled = status === "on";

      // feature:all で全機能を一括 on/off
      if (feature === "all") {
        logger.info(`[config] 全機能を一括更新します: ${status}`);
        for (const f of FEATURES) {
          state[f.stateKey] = enabled;
        }

        await interaction.reply({
          content: `Set **all features** to **${status}**!`,
          ephemeral: true,
        });
        logger.info("[config] レスポンス送信完了");
        return;
      }

      const def = FEATURE_BY_KEY.get(feature);

      if (!def) {
        logger.warn(`[config] 未知の機能が指定されました: ${feature}`);
        await interaction.reply({
          content: `Unknown feature: ${feature}`,
          ephemeral: true,
        });
        return;
      }

      logger.info(`[config] 設定を更新します: ${def.stateKey} = ${enabled}`);
      state[def.stateKey] = enabled;

      await interaction.reply({
        content: `Set **${feature}** to **${status}**!`,
        ephemeral: true,
      });
      logger.info("[config] レスポンス送信完了");
    } catch (error) {
      logger.error("[config] 実行中にエラーが発生しました", error);
      throw error;
    }
  },
};
