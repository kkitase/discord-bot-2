/**
 * Bot 機能の定義（単一の真実のソース）
 *
 * 機能を追加・変更するときは、この FEATURES 配列を1行編集するだけでよい。
 * /config の選択肢・ステータス一覧・state の初期値は、すべてここから導出される。
 */

// 各機能の定義
//   key      … /config の feature で指定する値（ユーザー向けの短い識別子）
//   name     … 表示名
//   stateKey … state オブジェクト上のフラグ名
//   default  … 起動時の初期値
const FEATURES = [
  {
    key: "mention",
    name: "Mention Response",
    stateKey: "mentionsEnabled",
    default: true,
  },
  {
    key: "welcome",
    name: "Welcome Message",
    stateKey: "welcomeEnabled",
    default: true,
  },
  {
    key: "intro",
    name: "Introduction Reply",
    stateKey: "introEnabled",
    default: true,
  },
  {
    key: "reaction",
    name: "Ambient Reactions",
    stateKey: "reactionsEnabled",
    default: true,
  },
  {
    key: "media",
    name: "Media Analysis",
    stateKey: "mediaCommentsEnabled",
    default: true,
  },
];

// key → 定義 の逆引きマップ
const FEATURE_BY_KEY = new Map(FEATURES.map((f) => [f.key, f]));

/**
 * 各機能の default 値から state オブジェクトを生成する
 * @returns {Object} stateKey をデフォルト値で初期化した state
 */
function createInitialState() {
  const state = {};
  for (const feature of FEATURES) {
    state[feature.stateKey] = feature.default;
  }
  return state;
}

module.exports = {
  FEATURES,
  FEATURE_BY_KEY,
  createInitialState,
};
