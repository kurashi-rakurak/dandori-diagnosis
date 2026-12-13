/*
 * わたしの段取りタイプ診断｜公開前に差し替える設定はこのファイルの1箇所だけ
 * ---------------------------------------------------------------------------
 * 公開手順:
 *   1. SITE_URL        … 診断サイトを公開したURL（シェア文とOGPに使います）
 *   2. BOOTH_REPORT_URL… BOOTHの詳細レポート商品ページURL（出品後に差し替え）
 *   3. UPSELL          … 結果ページ末尾で案内する既存商品のURL（出品中の実URLに差し替え）
 *   4. OGP_IMAGE       … かなで制作の共通キービジュアル（納品後に assets/ へ配置）
 * プレースホルダのまま公開しないこと。差し替え漏れがないか README のチェックリストで確認する。
 */
window.DANDORI_CONFIG = {
  // 診断サイト自体の公開URL（末尾スラッシュなし、2026-12-13 GitHub Pages公開で実URL化）
  SITE_URL: "https://kurashi-rakurak.github.io/dandori-diagnosis",

  // 詳細レポート（500円・買い切り）のBOOTH商品ページ（2026-12-13出品・公開済み）
  BOOTH_REPORT_URL: "https://hibilab.booth.pm/items/9372330",
  BOOTH_REPORT_PRICE: "500円（税込）",

  // OGP画像（かなで制作・2026-12-12検品合格、assets/ogp.jpg 配置済み）
  OGP_IMAGE: "assets/ogp.jpg",

  // アップセル案内（タイプ別に1商品だけ・結果ページ末尾に表示）
  // 先回り段取り派／その場対応派 → 週次ふりかえりシート
  // ためこみ整理派／ゆるっと調整派 → 献立シート
  UPSELL: {
    reviewSheet: {
      name: "週次ふりかえりシート",
      price: "980円",
      url: "https://hibilab.booth.pm/items/9316287",
      text: "段取りのクセは、1週間を振り返ると一番よく見えます。数字で残しておきたい方へ："
    },
    menuSheet: {
      name: "献立＆買い物リストシート",
      price: "980円",
      url: "https://hibilab.booth.pm/items/9316299",
      text: "毎日の「何作ろう」を先に決めておくと、買い物も料理もだいぶ楽になります："
    }
  },

  /*
   * 計測（外部送信は既定でOFF）
   * ANALYTICS_ENDPOINT が空の間は、イベントを localStorage に貯めるだけ
   * （公開した本人のブラウザでしか数えられない、動作確認用）。
   * 公開時は README「計測の実装メモ」の候補から1つ選び、送信先を設定する。
   */
  ANALYTICS_ENDPOINT: "",
  ANALYTICS_SITE_ID: ""
};
