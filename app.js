/*
 * わたしの段取りタイプ診断｜画面遷移と採点の実行
 * - 回答はブラウザ内でのみ処理し、外部送信・保存はしない（localStorage にも回答は保存しない）
 * - 計測イベントだけは track() 経由で数える（既定では localStorage のカウンタのみ。README 参照）
 */
(function () {
  "use strict";

  var CONFIG = window.DANDORI_CONFIG || {};
  var QUIZ = window.DANDORI_QUIZ;
  var QUESTIONS = QUIZ.QUESTIONS;
  var TYPES = QUIZ.TYPES;
  var TYPE_ORDER = QUIZ.TYPE_ORDER;

  /* ---------- 計測（設計書 第5節） ----------
   * イベント: view_top（開始数）/ quiz_start / quiz_complete（完走数）/
   *           result_view / booth_click / share_click / upsell_click
   * 既定動作: localStorage のカウンタを増やすだけ（外部送信なし）。
   * ANALYTICS_ENDPOINT を設定した場合のみ、個人を特定しない形で送信する。
   */
  function track(eventName, detail) {
    try {
      var key = "dandori_metrics";
      var data = {};
      try {
        data = JSON.parse(localStorage.getItem(key) || "{}");
      } catch (e) {
        data = {};
      }
      data[eventName] = (data[eventName] || 0) + 1;
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      /* localStorage が使えない環境では計測を諦める（診断自体は続行） */
    }
    if (window.goatcounter && window.goatcounter.count) {
      try {
        window.goatcounter.count({
          path: "/" + eventName,
          title: eventName,
          event: true
        });
      } catch (e) {
        /* 計測の失敗で診断を止めない */
      }
    }
    if (CONFIG.ANALYTICS_ENDPOINT) {
      try {
        var payload = JSON.stringify({
          site: CONFIG.ANALYTICS_SITE_ID || "",
          event: eventName,
          detail: detail || "",
          ts: new Date().toISOString()
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon(CONFIG.ANALYTICS_ENDPOINT, payload);
        } else {
          fetch(CONFIG.ANALYTICS_ENDPOINT, { method: "POST", body: payload, keepalive: true }).catch(function () {});
        }
      } catch (e) {
        /* 計測の失敗で診断を止めない */
      }
    }
  }

  /* ---------- 画面制御 ---------- */
  var screens = {
    top: document.getElementById("screen-top"),
    quiz: document.getElementById("screen-quiz"),
    result: document.getElementById("screen-result")
  };
  function show(name) {
    Object.keys(screens).forEach(function (k) {
      screens[k].hidden = k !== name;
    });
    window.scrollTo(0, 0);
  }

  /* ---------- 診断の状態 ---------- */
  var current = 0;
  var answers = []; // 選択したタイプキーの配列
  var displayOrders = []; // 質問ごとの選択肢表示順（シャッフル結果を保持し、戻る操作でも維持）

  function shuffledIndices(n) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(i);
    for (var j = arr.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var tmp = arr[j];
      arr[j] = arr[r];
      arr[r] = tmp;
    }
    return arr;
  }

  var progressLabel = document.getElementById("progress-label");
  var sceneLabel = document.getElementById("scene-label");
  var progressFill = document.getElementById("progress-fill");
  var questionText = document.getElementById("question-text");
  var choicesEl = document.getElementById("choices");
  var btnBack = document.getElementById("btn-back");

  function renderQuestion() {
    var q = QUESTIONS[current];
    progressLabel.textContent = "Q" + (current + 1) + " / " + QUESTIONS.length;
    sceneLabel.textContent = q.scene;
    progressFill.style.width = ((current + 1) / QUESTIONS.length) * 100 + "%";
    questionText.textContent = q.text;
    if (!displayOrders[current]) {
      displayOrders[current] = shuffledIndices(q.choices.length);
    }
    choicesEl.innerHTML = "";
    displayOrders[current].forEach(function (choiceIdx) {
      var choice = q.choices[choiceIdx];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choice.text;
      if (answers[current] === choice.type) btn.classList.add("selected");
      btn.addEventListener("click", function () {
        answers[current] = choice.type;
        if (current + 1 < QUESTIONS.length) {
          current += 1;
          renderQuestion();
        } else {
          finish();
        }
      });
      choicesEl.appendChild(btn);
    });
    btnBack.style.visibility = current === 0 ? "hidden" : "visible";
  }

  btnBack.addEventListener("click", function () {
    if (current > 0) {
      current -= 1;
      renderQuestion();
    }
  });

  /* ---------- 結果表示 ---------- */
  function finish() {
    var result = QUIZ.scoreQuiz(answers);
    track("quiz_complete", result.main);
    renderResult(result);
    track("result_view", result.main);
    show("result");
  }

  function renderResult(result) {
    var main = TYPES[result.main];
    var sub = TYPES[result.sub];

    document.getElementById("result-name").textContent = main.name;
    document.getElementById("result-catch").textContent = main.catchphrase;

    var summaryEl = document.getElementById("result-summary");
    summaryEl.innerHTML = "";
    main.summary.forEach(function (line) {
      var p = document.createElement("p");
      p.textContent = line;
      summaryEl.appendChild(p);
    });

    var descEl = document.getElementById("result-description");
    descEl.innerHTML = "";
    main.description.split("\n").forEach(function (para) {
      var p = document.createElement("p");
      p.textContent = para;
      descEl.appendChild(p);
    });

    var barsEl = document.getElementById("balance-bars");
    barsEl.innerHTML = "";
    TYPE_ORDER.forEach(function (k) {
      var t = TYPES[k];
      var row = document.createElement("div");
      row.className = "balance-row";
      var label = document.createElement("span");
      label.textContent = t.name;
      var trackEl = document.createElement("div");
      trackEl.className = "balance-track";
      var fill = document.createElement("div");
      fill.className = "balance-fill";
      fill.style.width = result.percents[k] + "%";
      fill.style.background = t.color;
      trackEl.appendChild(fill);
      var pct = document.createElement("span");
      pct.className = "balance-pct";
      pct.textContent = result.percents[k] + "%";
      row.appendChild(label);
      row.appendChild(trackEl);
      row.appendChild(pct);
      barsEl.appendChild(row);
    });

    // 無料範囲ではサブタイプは名前のみ（組み合わせ解説の全文は有料レポート範囲）
    document.getElementById("result-subtype").textContent =
      "サブタイプ：「" + sub.name + "」の傾向も持ち合わせています。" +
      "メインタイプとの組み合わせ解説は、詳細レポートに収録しています。";

    // Xシェア
    var shareText = QUIZ.buildShareText(result.main);
    var shareUrl =
      "https://twitter.com/intent/tweet?text=" +
      encodeURIComponent(shareText) +
      "&url=" +
      encodeURIComponent(CONFIG.SITE_URL || "");
    var btnShare = document.getElementById("btn-share");
    btnShare.href = shareUrl;
    btnShare.addEventListener("click", function () {
      track("share_click", result.main);
    });

    // BOOTH導線（UTM付き。購入数の照合は BOOTH 側の実数で行う）
    var boothUrl = CONFIG.BOOTH_REPORT_URL || "#";
    if (boothUrl.indexOf("REPLACE_ME") === -1 && boothUrl !== "#") {
      boothUrl += (boothUrl.indexOf("?") === -1 ? "?" : "&") + "utm_source=diagnosis&utm_medium=result&utm_campaign=dandori";
    }
    var btnBooth = document.getElementById("btn-booth");
    btnBooth.href = boothUrl;
    btnBooth.textContent = "詳細レポートを見る（BOOTH・" + (CONFIG.BOOTH_REPORT_PRICE || "500円（税込）") + "）";
    btnBooth.addEventListener("click", function () {
      track("booth_click", result.main);
    });

    // アップセル（タイプ別に1商品だけ・末尾に置く）
    var upsell = (CONFIG.UPSELL || {})[main.upsell];
    var upsellEl = document.getElementById("upsell-block");
    upsellEl.innerHTML = "";
    if (upsell) {
      var p1 = document.createElement("p");
      p1.textContent = upsell.text;
      var a = document.createElement("a");
      a.href = upsell.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = upsell.name + "（" + upsell.price + "・BOOTHで販売中）";
      a.addEventListener("click", function () {
        track("upsell_click", main.upsell);
      });
      p1.appendChild(a);
      upsellEl.appendChild(p1);
    }
  }

  /* ---------- 開始・リトライ ---------- */
  document.getElementById("btn-start").addEventListener("click", function () {
    track("quiz_start");
    current = 0;
    answers = [];
    displayOrders = [];
    show("quiz");
    renderQuestion();
  });

  document.getElementById("btn-retry").addEventListener("click", function () {
    current = 0;
    answers = [];
    displayOrders = [];
    show("top");
  });

  track("view_top");
  show("top");
})();
