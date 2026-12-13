/*
 * わたしの段取りタイプ診断｜質問データ・タイプ文・採点ロジック
 * 原典: ~/workspace/goals/goal/files/診断ファネル-質問とレポート原稿-20261212.md
 *       ~/workspace/goals/goal/files/診断ファネル試作設計-20261212.md
 *
 * 注意（選択肢→タイプ対応について）:
 * 原稿ファイルでは選択肢ごとのタイプ対応マーカーが欠落していたため、
 * 本ファイルの対応は各選択肢の文面の意味から推定して割り当てた。
 * 推定根拠と、判断が割れやすい設問の一覧は README.md「対応表の推定について」に記載。
 * 公開前に原稿作成者への照合を推奨する。
 *
 * このファイルはブラウザ（window）と Node（module.exports）の両方で読み込める。
 */
(function (global) {
  "use strict";

  // タイプ定義（表示順＝最終タイブレークの優先順）
  var TYPES = {
    sakimawari: {
      key: "sakimawari",
      name: "先回り段取り派",
      catchphrase: "未来の自分を助けるのが上手なタイプ",
      color: "#e8873a",
      summary: [
        "先のことを考えて、今のうちに用意しておくのが得意なタイプです。",
        "買い物リスト、献立、予定の管理など、「決めておく」ことで日々の迷いを減らしています。",
        "その分、予定が崩れたときの立て直しに少し時間がかかることもあります。"
      ],
      description:
        "先回り段取り派の人は、「あとで困らないように」を自然に考えられる人です。買い物はリストを作ってから、料理は献立を決めてから、予定はカレンダーに入れてから。当日の自分が迷わず動けるように、先に道筋をつけておくのが習慣になっています。\n" +
        "この進め方のいいところは、1回決めれば何度も悩まなくて済むこと。決断の回数が減るので、日々の小さな疲れがたまりにくい傾向があります。\n" +
        "一方で、先に決めた分だけ、変更に弱い面もあります。急な予定変更や、決めていた献立の材料が売り切れだったりすると、代わりの案を考えるのにエネルギーが要ります。また、「ちゃんと決めなきゃ」と考える時間が長くなり、決めること自体が負担になる場面も出てきます。",
      upsell: "reviewSheet"
    },
    sonoba: {
      key: "sonoba",
      name: "その場対応派",
      catchphrase: "動きながら考える、瞬発力のタイプ",
      color: "#3a9e6e",
      summary: [
        "そのときの状況を見て、サッと判断して動けるタイプです。",
        "決めごとを先に固めすぎず、目の前の材料や気分に合わせて進めるのが自然体です。",
        "その分、買い忘れや締切直前の慌ただしさが出やすい場面もあります。"
      ],
      description:
        "その場対応派の人は、状況判断の速さが持ち味です。冷蔵庫を開けて中身を見てから献立が決まる、店に行ってから必要なものが見えてくる、予定が変わっても「じゃあこうしよう」と切り替えられる。決めごとを先に固めない分、変化に強いタイプです。\n" +
        "日常の小さな変更——材料が売り切れ、急な来客、天気が崩れた——にいちばん強いのはこのタイプで、周りが止まっている場面でも動き続けられます。\n" +
        "一方で、先に決めていない分だけ、その場の判断が毎日必要になります。買い忘れに家で気づく、締切の直前になって慌てる、ストックが切れているのに気づくのが遅れる、といった場面が出やすいのも事実です。判断の回数が多いので、疲れている日ほど「決めること」自体がしんどくなります。",
      upsell: "reviewSheet"
    },
    tamekomi: {
      key: "tamekomi",
      name: "ためこみ整理派",
      catchphrase: "そろえてから進める、安定感のタイプ",
      color: "#4a7fb5",
      summary: [
        "物や情報をそろえて、状態を把握してから進めるのが得意なタイプです。",
        "在庫管理や置き場所のルールなど、「仕組みで回す」工夫が暮らしの安定感につながっています。",
        "その分、そろえること自体に時間を使いすぎる場面もあります。"
      ],
      description:
        "ためこみ整理派の人は、「まず状態をそろえる」ことが暮らしの土台になっています。冷蔵庫の中身を把握してから買い物に行く、物の置き場所が決まっている、記録をつけて全体を見渡す。場当たりではなく、仕組みで回す進め方です。\n" +
        "この進め方のいいところは、再現性があること。一度仕組みができれば、忙しい日でも同じ水準で暮らしが回ります。探し物や二重買いといった「管理の漏れ」も少ない傾向があります。\n" +
        "一方で、そろえる工程が丁寧な分、始めるまでの準備に時間がかかります。整理そのものが目的になって、肝心の作業が後回しになることも。また、ストックや記録が増えすぎると、把握しているつもりが追いつかなくなる場面も出てきます。",
      upsell: "menuSheet"
    },
    yurutto: {
      key: "yurutto",
      name: "ゆるっと調整派",
      catchphrase: "無理のない範囲で回す、マイペースなタイプ",
      color: "#b565a7",
      summary: [
        "完璧を目指さず、無理のない範囲で暮らしを回すタイプです。",
        "力を入れるところと抜くところの見極めが上手で、長く続けられるペースを知っています。",
        "その分、先延ばしが重なって、後でまとめて大変になる場面もあります。"
      ],
      description:
        "ゆるっと調整派の人は、「続くかどうか」を基準に暮らしを回すタイプです。掃除は生活できる範囲でよし、献立は作りやすいものでよし、予定は余裕を持って組む。力を抜く判断ができるので、燃え尽きにくく、ペースが長続きします。\n" +
        "この進め方のいいところは、回復力があること。忙しい週や体調の悪い日があっても、「まあ今週はこのくらいで」と受け止めて立て直せます。細かいルールに縛られない分、気持ちの余裕も残ります。\n" +
        "一方で、先延ばしが重なると、後でまとめて対処する場面が出てきます。ストックが切れて困る、締切の前に一気にやる、片付けが「来客前の大仕事」になる、といった形です。悪いのではなく、「ゆるさの置き場所」を少し調整すると、後半のしんどさが減ります。",
      upsell: "menuSheet"
    }
  };

  var TYPE_ORDER = ["sakimawari", "sonoba", "tamekomi", "yurutto"];

  // 同点時に優先する場面（設計書: 「予定・時間」の得点を優先）
  var PRIORITY_SCENE = "予定・時間";

  // 質問20問。choices は原稿の表示順のまま収録し、各選択肢にタイプ対応を持たせる。
  // 画面表示時は app.js 側で選択肢の並びをシャッフルする（位置による偏りを避けるため）。
  var QUESTIONS = [
    {
      scene: "買い物",
      text: "スーパーに行くとき、買い物リストはどうしてる？",
      choices: [
        { text: "家を出る前に、スマホやメモに書いておく", type: "sakimawari" },
        { text: "頭の中でだいたい決めて、店で見ながら調整する", type: "sonoba" },
        { text: "冷蔵庫の中を確認して、足りないものだけメモする", type: "tamekomi" },
        { text: "特に決めず、目についたものを買うことが多い", type: "yurutto" }
      ]
    },
    {
      scene: "買い物",
      text: "お買い得品やセールを見かけたら？",
      choices: [
        { text: "必要なものが安ければ、予定になくても買う", type: "sonoba" },
        { text: "よく使うものなら、少し多めに買っておく", type: "tamekomi" },
        { text: "買い物リストにあるものだけを買う", type: "sakimawari" },
        { text: "気分が乗ったら買う。乗らなければ素通り", type: "yurutto" }
      ]
    },
    {
      scene: "買い物",
      text: "買い物に行くペースは？",
      choices: [
        { text: "週に1回くらいのまとめ買いが基本", type: "sakimawari" },
        { text: "必要なときに、ちょこちょこ行く", type: "sonoba" },
        { text: "家の在庫が減ってきたタイミングで行く", type: "tamekomi" },
        { text: "気が向いたとき、散歩ついでに行く", type: "yurutto" }
      ]
    },
    {
      scene: "買い物",
      text: "買うか迷うものがあったときは？",
      choices: [
        { text: "値段と使う場面を考えて、その場で決める", type: "sonoba" },
        { text: "一度持ち帰って考えて、次回に回すこともある", type: "tamekomi" },
        { text: "迷うものは「買うもの候補」に入れておいて、後日まとめて決める", type: "sakimawari" },
        { text: "迷ったら今日は買わない。また今度でいいや、と思う", type: "yurutto" }
      ]
    },
    {
      scene: "料理・食事",
      text: "夕食の献立はどう決めることが多い？",
      choices: [
        { text: "週の初めに、数日分をざっくり決めておく", type: "sakimawari" },
        { text: "その日の気分と、冷蔵庫の中身で決める", type: "sonoba" },
        { text: "冷蔵庫にあるものから順に使う", type: "tamekomi" },
        { text: "簡単に作れるものや、買ってきたもので済ませる日もある", type: "yurutto" }
      ]
    },
    {
      scene: "料理・食事",
      text: "料理を始めるときの動き方は？",
      choices: [
        { text: "材料と調味料をひと通りそろえてから始める", type: "tamekomi" },
        { text: "手順を頭に入れて、段取りを決めてから始める", type: "sakimawari" },
        { text: "とりあえず火をつけて、やりながら考える", type: "sonoba" },
        { text: "作りやすいところから、のんびり手をつける", type: "yurutto" }
      ]
    },
    {
      scene: "料理・食事",
      text: "作り置きや下ごしらえはしてる？",
      choices: [
        { text: "休日などにまとめてやっておく", type: "sakimawari" },
        { text: "余裕のある日に、気が向いたらやる", type: "yurutto" },
        { text: "食材を買った日に、下処理だけしておく", type: "tamekomi" },
        { text: "あまりしない。その都度作る派", type: "sonoba" }
      ]
    },
    {
      scene: "料理・食事",
      text: "食材が余りそうなときは？",
      choices: [
        { text: "その日のうちに、別の料理に変えて使う", type: "sonoba" },
        { text: "余る前に使い切れる献立を考える", type: "sakimawari" },
        { text: "冷凍して、後日の自分に任せる", type: "tamekomi" },
        { text: "使い切れる分だけ買うようにしているので、あまり余らない", type: "yurutto" }
      ]
    },
    {
      scene: "掃除・片付け",
      text: "掃除のタイミングは？",
      choices: [
        { text: "曜日や時間を決めて、習慣にしている", type: "sakimawari" },
        { text: "気になったときに、サッとやる", type: "sonoba" },
        { text: "一か所ずつ区切って、順番に進める", type: "tamekomi" },
        { text: "来客前や、気分が乗ったときにまとめてやる", type: "yurutto" }
      ]
    },
    {
      scene: "掃除・片付け",
      text: "片付けで大事にしているのは？",
      choices: [
        { text: "物の置き場所を決めておくこと", type: "tamekomi" },
        { text: "散らかる前に、小まめに戻すこと", type: "sakimawari" },
        { text: "気になった場所から手をつけること", type: "sonoba" },
        { text: "完璧を目指さず、生活できる範囲でよしとすること", type: "yurutto" }
      ]
    }
  ];

  QUESTIONS.push(
    {
      scene: "掃除・片付け",
      text: "洗剤や掃除道具の管理は？",
      choices: [
        { text: "使い切る前に、次のを用意しておく", type: "sakimawari" },
        { text: "切らしたら、そのときに買う", type: "sonoba" },
        { text: "種類ごとに場所を決めて、ストックしている", type: "tamekomi" },
        { text: "1本でいろいろ使えるものを選んで、数を少なくしている", type: "yurutto" }
      ]
    },
    {
      scene: "掃除・片付け",
      text: "散らかった部屋を見たとき、どう動く？",
      choices: [
        { text: "まず全体を見て、順番を決めてから動く", type: "tamekomi" },
        { text: "とりあえず手近なものから片付ける", type: "sonoba" },
        { text: "「週末にやろう」と予定に入れる", type: "sakimawari" },
        { text: "まあ生活できるし、と様子を見る", type: "yurutto" }
      ]
    },
    {
      scene: "予定・時間",
      text: "予定の管理はどうしてる？",
      choices: [
        { text: "カレンダーやアプリに、先々まで入れておく", type: "sakimawari" },
        { text: "決まった予定だけ入れて、あとは柔軟に空けておく", type: "yurutto" },
        { text: "頭の中で、だいたい把握している", type: "sonoba" },
        { text: "週の初めに、1週間分を見直す時間がある", type: "tamekomi" }
      ]
    },
    {
      scene: "予定・時間",
      text: "朝の支度の進め方は？",
      choices: [
        { text: "前の晩に、服や持ち物を用意しておく", type: "sakimawari" },
        { text: "起きてから、その日の天気と気分で決める", type: "sonoba" },
        { text: "だいたい同じ流れで、迷わないようにしている", type: "tamekomi" },
        { text: "時間に余裕を持って、ゆっくり進める", type: "yurutto" }
      ]
    },
    {
      scene: "予定・時間",
      text: "約束の時間への動き方は？",
      choices: [
        { text: "早めに着くように家を出る", type: "sakimawari" },
        { text: "ちょうどくらいに着くのが好き", type: "yurutto" },
        { text: "ギリギリになることもあるけど、だいたい間に合う", type: "sonoba" },
        { text: "前日に、持ち物と行き方をそろえておく", type: "tamekomi" }
      ]
    },
    {
      scene: "予定・時間",
      text: "やることが重なったときは？",
      choices: [
        { text: "優先順位をつけて、順番に片付ける", type: "tamekomi" },
        { text: "締切が近いものから手をつける", type: "sonoba" },
        { text: "あらかじめ分散させておくので、重なることは少なめ", type: "sakimawari" },
        { text: "できるものからやって、残りは調整する", type: "yurutto" }
      ]
    },
    {
      scene: "お金・モノの管理",
      text: "日用品のストックはどうしてる？",
      choices: [
        { text: "在庫の数をだいたい把握して、減ったら補充する", type: "tamekomi" },
        { text: "なくなる前に買っておくのが習慣", type: "sakimawari" },
        { text: "なくなってから気づいて買う", type: "sonoba" },
        { text: "ストックは最小限にして、その都度買う", type: "yurutto" }
      ]
    },
    {
      scene: "お金・モノの管理",
      text: "家計の把握は？",
      choices: [
        { text: "アプリやメモで、出費を記録している", type: "tamekomi" },
        { text: "月の予算を先に決めている", type: "sakimawari" },
        { text: "大きな出費だけ覚えている", type: "sonoba" },
        { text: "だいたいの感覚で回している", type: "yurutto" }
      ]
    },
    {
      scene: "お金・モノの管理",
      text: "買うか迷ったときの決め手は？",
      choices: [
        { text: "置く場所があるかどうか", type: "tamekomi" },
        { text: "今の自分に必要かどうか、その場で判断する", type: "sonoba" },
        { text: "買い物リストに入れて、数日置いてから決める", type: "sakimawari" },
        { text: "迷うなら、今回は見送る", type: "yurutto" }
      ]
    },
    {
      scene: "お金・モノの管理",
      text: "冷蔵庫や棚の中身の見直しは？",
      choices: [
        { text: "定期的に見直す日を決めている", type: "sakimawari" },
        { text: "賞味期限が近いものから使うようにしている", type: "tamekomi" },
        { text: "気づいたときに、サッと見直す", type: "sonoba" },
        { text: "詰め込みすぎないようにして、だいたい把握している", type: "yurutto" }
      ]
    }
  );

  /*
   * 採点（設計書どおり）
   * - 選んだ選択肢のタイプに1点ずつ加点し、最多タイプを結果とする
   * - 同点の場合は場面「予定・時間」（Q13〜16）の得点を優先する
   * - それでも同点の場合は TYPE_ORDER の並び順で決める（決定的に動作させるための最終規則）
   * - 2位タイプをサブタイプとする（同点の扱いは同じ規則を適用）
   * answers: 選択したタイプキーの配列（長さ20）
   */
  function scoreQuiz(answers) {
    var totals = {};
    var priorityTotals = {};
    TYPE_ORDER.forEach(function (k) {
      totals[k] = 0;
      priorityTotals[k] = 0;
    });
    answers.forEach(function (typeKey, i) {
      if (!(typeKey in totals)) return;
      totals[typeKey] += 1;
      if (QUESTIONS[i] && QUESTIONS[i].scene === PRIORITY_SCENE) {
        priorityTotals[typeKey] += 1;
      }
    });
    var ranked = TYPE_ORDER.slice().sort(function (a, b) {
      if (totals[b] !== totals[a]) return totals[b] - totals[a];
      if (priorityTotals[b] !== priorityTotals[a]) return priorityTotals[b] - priorityTotals[a];
      return TYPE_ORDER.indexOf(a) - TYPE_ORDER.indexOf(b);
    });
    var total = answers.length || 1;
    var percents = {};
    TYPE_ORDER.forEach(function (k) {
      percents[k] = Math.round((totals[k] / total) * 100);
    });
    return {
      main: ranked[0],
      sub: ranked[1],
      ranking: ranked,
      totals: totals,
      priorityTotals: priorityTotals,
      percents: percents
    };
  }

  // Xシェア用の定型文（原稿の投稿文下書きに準拠）
  function buildShareText(typeKey) {
    var t = TYPES[typeKey];
    return "わたしの段取りタイプ診断、私は「" + t.name + "」でした。" + t.catchphrase + "。";
  }

  var api = {
    TYPES: TYPES,
    TYPE_ORDER: TYPE_ORDER,
    PRIORITY_SCENE: PRIORITY_SCENE,
    QUESTIONS: QUESTIONS,
    scoreQuiz: scoreQuiz,
    buildShareText: buildShareText
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.DANDORI_QUIZ = api;
})(typeof window !== "undefined" ? window : globalThis);
