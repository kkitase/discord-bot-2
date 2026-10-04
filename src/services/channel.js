/**
 * チャンネル操作ユーティリティ
 */

const logger = require("../utils/logger");

/**
 * ギルドのチャンネルキャッシュから取得（非同期fetch不要の場合）
 * @param {Guild} guild - Discordギルド
 * @param {string|null} channelId - チャンネルID
 * @param {string} purpose - チャンネルの用途（ログ用）
 * @returns {Channel|null} チャンネルオブジェクトまたはnull
 */
function getChannelFromCache(guild, channelId, purpose) {
  if (!channelId) {
    logger.warn(`${purpose}用のチャンネルIDが設定されていません`);
    return null;
  }

  const channel = guild.channels.cache.get(channelId);
  if (!channel) {
    logger.error(`${purpose}用チャンネル (ID: ${channelId}) が見つかりません`);
    return null;
  }
  return channel;
}

module.exports = {
  getChannelFromCache,
};
