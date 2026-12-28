/* ==========================================================================
   OPENCHAT Interactive Logic
   1. Mobile Drawer Navigation
   2. 4-Stage Automation Pipeline Inspector
   3. Interactive Follow-Gate IG DM Simulator
   4. FAQ Accordion
   ========================================================================== */

(() => {
  /* ------------------------------------------------------------------------
     0A. Hero Scroll-Zoom Engine:
         Scroll down -> Zoom into Hero title -> Title & vignette fade out
         -> Background 3-scene animation becomes 100% clear -> Continue to next section
     ------------------------------------------------------------------------ */
  const heroScrollStage = document.getElementById("heroScrollStage");
  const heroForeground = document.getElementById("heroForeground");
  const heroVignette = document.getElementById("heroVignette");
  const ocShell = document.getElementById("ocShell");
  const heroScrollCue = document.getElementById("heroScrollCue");

  if (heroScrollStage && heroForeground && ocShell) {
    let ticking = false;

    function updateHeroScroll() {
      ticking = false;
      const rect = heroScrollStage.getBoundingClientRect();
      const totalScrollable = Math.max(1, heroScrollStage.offsetHeight - window.innerHeight);
      const rawProgress = Math.min(1, Math.max(0, -rect.top / totalScrollable));

      // Phase 1 (0.0 -> 0.50): Zoom title toward viewer and fade it out
      const zoomPhase = Math.min(1, rawProgress / 0.5);
      const easedZoom = 1 - Math.pow(1 - zoomPhase, 2.2);

      // Scale from 1 -> 2.35 as user scrolls down
      const fgScale = 1 + easedZoom * 1.35;
      // Fade title out cleanly between 0.14 and 0.48
      const fgOpacity = Math.max(0, Math.min(1, 1 - Math.max(0, (rawProgress - 0.12) / 0.34)));

      heroForeground.style.transform = `scale(${fgScale.toFixed(3)})`;
      heroForeground.style.opacity = fgOpacity.toFixed(3);
      heroForeground.style.pointerEvents = fgOpacity < 0.08 ? "none" : "auto";

      // Lift dark vignette completely so background animation becomes crystal clear
      if (heroVignette) {
        const vigOpacity = Math.max(0, 1 - zoomPhase * 1.15);
        heroVignette.style.opacity = vigOpacity.toFixed(3);
      }

      // Brighten & gently scale background 3-scene animation window to 100% clarity
      const bgOpacity = 0.44 + easedZoom * 0.56;
      const bgScale = 0.96 + easedZoom * 0.04;
      ocShell.style.opacity = Math.min(1, bgOpacity).toFixed(3);
      ocShell.style.transform = `scale(${bgScale.toFixed(3)})`;

      // Show subtle scroll cue once background animation is fully revealed
      if (heroScrollCue) {
        heroScrollCue.classList.toggle("is-visible", rawProgress > 0.48 && rawProgress < 0.94);
      }
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateHeroScroll);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateHeroScroll, { passive: true });
    updateHeroScroll();
  }

  /* ------------------------------------------------------------------------
     0. Hero Background 3-Scene Sequential Animation:
        Scene 1: Comments only -> Highlight keywords -> Pop ✓ -> Auto Reply「已經私信咗」
        (Scene Transition)
        Scene 2: Our side replies in Instagram DM
        (Scene Transition)
        Scene 3: Check Follow -> Highlight「已追蹤」button + Pop ✓ -> Send Tutorial Link
     ------------------------------------------------------------------------ */
  const bgScene1 = document.getElementById("bgScene1");
  const bgScene2 = document.getElementById("bgScene2");
  const bgScene3 = document.getElementById("bgScene3");
  const bgTopStatus = document.getElementById("bgTopStatus");
  const bgS1Status = document.getElementById("bgS1Status");
  const bgS2Status = document.getElementById("bgS2Status");
  const bgS3Status = document.getElementById("bgS3Status");
  const s1Comments = document.querySelectorAll("[data-s1-comment]");
  const s1Ticks = document.querySelectorAll("[data-s1-tick]");
  const s1Replies = document.querySelectorAll("[data-s1-reply]");
  const bgS2Typing = document.getElementById("bgS2Typing");
  const bgS2Msg1 = document.getElementById("bgS2Msg1");
  const bgS3Follow = document.getElementById("bgS3Follow");
  const bgS3SendLink = document.getElementById("bgS3SendLink");
  const bgS3FollowBtn = document.getElementById("bgS3FollowBtn");
  const bgS3FollowTick = document.getElementById("bgS3FollowTick");
  const bgS3ConfirmBar = document.getElementById("bgS3ConfirmBar");
  const tlSteps = document.querySelectorAll("[data-tl-step]");
  const bgAgentCursor = document.getElementById("bgAgentCursor");

  if (bgScene1 && bgScene2 && bgScene3) {
    const scenes = [bgScene1, bgScene2, bgScene3];
    let seqTimers = [];

    function moveCursor(topPct, leftPct) {
      if (!bgAgentCursor) return;
      bgAgentCursor.style.top = `${topPct}%`;
      bgAgentCursor.style.left = `${leftPct}%`;
    }

    function showScene(activeIdx) {
      scenes.forEach((sc, idx) => {
        if (idx === activeIdx) {
          sc.classList.remove("is-leaving");
          sc.classList.add("is-active");
        } else if (sc.classList.contains("is-active")) {
          sc.classList.remove("is-active");
          sc.classList.add("is-leaving");
          seqTimers.push(setTimeout(() => sc.classList.remove("is-leaving"), 700));
        } else {
          sc.classList.remove("is-active", "is-leaving");
        }
      });

      tlSteps.forEach((step) => {
        const idx = Number(step.dataset.tlStep);
        step.classList.toggle("is-active", idx === activeIdx);
        step.classList.toggle("is-done", idx < activeIdx);
      });
    }

    function resetAllScenes() {
      seqTimers.forEach((id) => clearTimeout(id));
      seqTimers = [];

      s1Comments.forEach((c) => c.classList.remove("is-kw-detected"));
      s1Ticks.forEach((t) => t.classList.remove("is-popped"));
      s1Replies.forEach((r) => r.classList.remove("is-reply-shown"));

      if (bgS2Typing) bgS2Typing.classList.remove("is-typing");
      if (bgS2Msg1) bgS2Msg1.classList.remove("is-msg-visible");

      if (bgS3Follow) bgS3Follow.classList.add("is-sub-active");
      if (bgS3SendLink) bgS3SendLink.classList.remove("is-sub-active");
      if (bgS3FollowBtn) bgS3FollowBtn.classList.remove("is-btn-highlighted");
      if (bgS3FollowTick) bgS3FollowTick.classList.remove("is-popped");
      if (bgS3ConfirmBar) bgS3ConfirmBar.classList.remove("is-confirmed");
    }

    function playThreeSceneLoop() {
      resetAllScenes();

      /* ---------- SCENE 1 (0.0s -> 4.9s): Comments Only -> Highlight -> Tick -> Auto Reply ---------- */
      showScene(0);
      if (bgTopStatus) bgTopStatus.textContent = "SCENE 01 / 03 · IG 帖子留言區";
      if (bgS1Status) bgS1Status.textContent = "顯示留言中";
      moveCursor(32, 34);

      // 0.9s: Highlight keywords across comments
      seqTimers.push(
        setTimeout(() => {
          if (bgS1Status) bgS1Status.textContent = "偵測關鍵字「教學」";
          s1Comments.forEach((c, i) => {
            seqTimers.push(
              setTimeout(() => {
                c.classList.add("is-kw-detected");
                moveCursor(30 + i * 16, 40);
              }, i * 240)
            );
          });
        }, 900)
      );

      // 1.9s: Pop ✓ ticks
      seqTimers.push(
        setTimeout(() => {
          if (bgS1Status) bgS1Status.textContent = "命中關鍵字 ✓";
          s1Ticks.forEach((t, i) => {
            seqTimers.push(setTimeout(() => t.classList.add("is-popped"), i * 180));
          });
          moveCursor(44, 72);
        }, 1900)
      );

      // 2.9s: Expand Auto Public Replies saying「已經私信咗」
      seqTimers.push(
        setTimeout(() => {
          if (bgS1Status) bgS1Status.textContent = "已自動公開回覆";
          s1Replies.forEach((r, i) => {
            seqTimers.push(setTimeout(() => r.classList.add("is-reply-shown"), i * 200));
          });
          moveCursor(56, 48);
        }, 2900)
      );

      /* ---------- SCENE 2 (5.0s -> 8.8s): Transition -> Our Side Replies in DM ---------- */
      seqTimers.push(
        setTimeout(() => {
          showScene(1);
          if (bgTopStatus) bgTopStatus.textContent = "SCENE 02 / 03 · 私訊自動回覆";
          if (bgS2Status) bgS2Status.textContent = "輸入私訊中…";
          moveCursor(50, 62);

          if (bgS2Typing) bgS2Typing.classList.add("is-typing");

          seqTimers.push(
            setTimeout(() => {
              if (bgS2Typing) bgS2Typing.classList.remove("is-typing");
              if (bgS2Msg1) bgS2Msg1.classList.add("is-msg-visible");
              if (bgS2Status) bgS2Status.textContent = "已發送私訊 ✓";
              moveCursor(58, 66);
            }, 950)
          );
        }, 5000)
      );

      /* ---------- SCENE 3 (8.9s -> 14.4s): Transition -> 「已追蹤」+ ✓ -> Send Tutorial Link ---------- */
      seqTimers.push(
        setTimeout(() => {
          showScene(2);
          if (bgTopStatus) bgTopStatus.textContent = "SCENE 03 / 03 · 確認 Follow & 派連結";
          if (bgS3Status) bgS3Status.textContent = "檢查 Follow 狀態";
          moveCursor(48, 64);

          // Highlight「已追蹤」button
          seqTimers.push(
            setTimeout(() => {
              if (bgS3FollowBtn) bgS3FollowBtn.classList.add("is-btn-highlighted");
              if (bgS3Status) bgS3Status.textContent = "已追蹤 ✓";
            }, 850)
          );

          // Pop ✓ tick beside「已追蹤」
          seqTimers.push(
            setTimeout(() => {
              if (bgS3FollowTick) bgS3FollowTick.classList.add("is-popped");
              if (bgS3ConfirmBar) bgS3ConfirmBar.classList.add("is-confirmed");
              moveCursor(48, 72);
            }, 1450)
          );

          // Switch smoothly to sending the exclusive tutorial link
          seqTimers.push(
            setTimeout(() => {
              if (bgS3Follow) bgS3Follow.classList.remove("is-sub-active");
              if (bgS3SendLink) bgS3SendLink.classList.add("is-sub-active");
              if (bgS3Status) bgS3Status.textContent = "已派發教學連結 ✓";
              moveCursor(55, 58);
            }, 2800)
          );
        }, 8900)
      );

      // Seamless loop back to Scene 1
      seqTimers.push(setTimeout(playThreeSceneLoop, 14600));
    }

    playThreeSceneLoop();
  }

  /* ------------------------------------------------------------------------
     1. Mobile Drawer Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      mobileDrawer.setAttribute("aria-hidden", String(!open));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.setAttribute("aria-hidden", "true");
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. 4-Stage Interactive Pipeline Inspector
     ------------------------------------------------------------------------ */
  const stages = [
    {
      pill: "STEP 01 · 關鍵字偵測",
      tag: "WEBHOOK < 0.5s",
      title: "精準捕捉 Reels 留言，零延遲啟動流程",
      desc: "只要觀眾喺你指定嘅 Reels 下面留言關鍵字（支援模糊比對同多組同義詞），OpenChat 會透過官方 API 即時收到通知並啟動私訊任務，凌晨爆片都唔會漏接任何一個潛在客戶。",
      userAction: "出片時講一句關鍵字（例如「教學」），完全唔使手動睇留言。",
      autoList: [
        "24/7 監聽指定 Reels 或全帳號留言事件",
        "支援多組關鍵字與容錯比對，唔怕觀眾打錯字",
        "自動過濾重複洗版留言，避免誤觸發騷擾",
      ],
      tags: ["官方 Meta API", "多關鍵字比對", "防洗版保護"],
      preview: {
        head: "REELS COMMENT LISTENER",
        badge: "MATCHED · 0.3s",
        body: `
          <div class="preview-bubble">
            <strong>@mandy_design</strong> 喺 Reels 留言：<br />
            <span class="text-accent">「想要教學！唔該晒 🙌」</span>
          </div>
          <div class="preview-bubble preview-bubble-accent">
            <span class="mono-label text-accent">TRIGGER MATCHED</span><br />
            命中關鍵字 <strong>「教學」</strong> → 立即排入公開回覆與私訊佇列
          </div>
        `,
        metaLeft: "規則 ID: REELS-2026-04",
        metaRight: "響應延遲: 310ms",
      },
    },
    {
      pill: "STEP 02 · 公開回覆",
      tag: "ALGO BOOST",
      title: "即時公開回覆留言，順手推高 Reels 演算法權重",
      desc: "系統會自動喺留言區公開回覆觀眾，提醒佢去 Inbox 查收。多組自然變化嘅口語文案既顯得親切真實，又直接將留言數翻倍，助推 Reels 進入更大流量池。",
      userAction: "完全免人手操作，唔使逐個回覆「已 PM」。",
      autoList: [
        "內建多組廣東話 / 繁中自然回覆模板隨機輪換",
        "有效拉高貼文互動率，吸引更多路人跟住留言",
        "提示對方檢查私訊，大幅提升 DM 開啟率",
      ],
      tags: ["隨機自然文案", "推高互動率", "提升 DM 開啟"],
      preview: {
        head: "PUBLIC COMMENT AUTO-REPLY",
        badge: "REPLIED · +0.6s",
        body: `
          <div class="preview-bubble">
            <strong>@mandy_design</strong>：想要教學！唔該晒 🙌
          </div>
          <div class="preview-bubble preview-bubble-accent">
            <strong>@your_studio</strong>（自動回覆）：<br />
            「已經 Send 咗去你 Inbox 啦！快啲睇下私訊領取完整教學 👇」
          </div>
        `,
        metaLeft: "文案變體 #2 / 5",
        metaRight: "留言互動 +100%",
      },
    },
    {
      pill: "STEP 03 · Follow 驗證",
      tag: "TRUE FOLLOW GATE",
      title: "即時核對追蹤狀態，未 Follow 先引導漲粉",
      desc: "OpenChat 透過官方介面即時查核留言者係咪已經追蹤你嘅帳號。如果未 Follow，會先送上友善嘅追蹤提示同「我已 Follow，重新領取」按鈕，幫你將好奇流量變成長期粉絲。",
      userAction: "毋須手動人肉核對，系統自動幫你把關。",
      autoList: [
        "即時查詢官方追蹤狀態，真・確認先放行",
        "未追蹤觀眾自動進入 Follow-Gate 引導分支",
        "一鍵重新驗證按鈕，體驗流暢唔會流失轉化",
      ],
      tags: ["真 Follow 核對", "防白嫖連結", "一鍵重試驗證"],
      preview: {
        head: "FOLLOW-GATE VERIFICATION",
        badge: "CHECKING...",
        body: `
          <div class="preview-bubble">
            <span class="mono-label">STATUS: NOT FOLLOWING</span><br />
            「多謝留言！呢份教學係粉絲專屬福利，只要 Follow 咗我再㩒下面個掣，即刻自動 Send 條連結畀你 👇」
          </div>
          <div class="preview-bubble preview-bubble-accent">
            <strong>[ ✓ 我已 Follow，立即領取連結 ]</strong>
          </div>
        `,
        metaLeft: "驗證模式: 即時 API 查詢",
        metaRight: "平均漲粉轉化: 68%",
      },
    },
    {
      pill: "STEP 04 · 派發連結",
      tag: "AUTO CONVERSION",
      title: "確認已 Follow 即刻派發專屬教學連結",
      desc: "一旦確認對方已經追蹤你，OpenChat 就會秒速喺私訊送出專屬教學連結、Notion 資源、免費模板或者預約頁面，令你訓覺期間都可以持續自動漲粉同轉化。",
      userAction: "睇住追蹤人數同連結點擊率持續上升。",
      autoList: [
        "秒速發送專屬教學連結與行動呼籲卡片",
        "支援按不同 Reels 派發不同資源連結",
        "記錄每次觸發與送出狀態，成效一目了然",
      ],
      tags: ["專屬連結派發", "多資源對應", "24/7 自動轉化"],
      preview: {
        head: "EXCLUSIVE LINK DELIVERY",
        badge: "VERIFIED ✓",
        body: `
          <div class="preview-bubble preview-bubble-accent">
            <span class="mono-label text-accent">FOLLOW CONFIRMED</span><br />
            「多謝追蹤！呢條係你專屬嘅完整教學連結，撳入去就可以即刻睇：」
            <div class="dm-link-card" style="margin-top:10px;">
              <span>automaticflowai.com/guide</span>
              <span class="dm-link-badge">已解鎖</span>
            </div>
          </div>
        `,
        metaLeft: "送達狀態: Delivered",
        metaRight: "總耗時: 1.4s",
      },
    },
  ];

  let currentStep = 0;
  const nodeBtns = document.querySelectorAll(".flow-node");
  const modalTabs = document.querySelectorAll(".modal-tab");
  const flowModal = document.getElementById("flowModal");
  const closeFlowModal = document.getElementById("closeFlowModal");
  const inspStepPill = document.getElementById("inspStepPill");
  const inspTag = document.getElementById("inspTag");
  const inspTitle = document.getElementById("inspTitle");
  const inspDesc = document.getElementById("inspDesc");
  const inspUserAction = document.getElementById("inspUserAction");
  const inspAutoList = document.getElementById("inspAutoList");
  const inspTags = document.getElementById("inspTags");
  const inspPreview = document.getElementById("inspPreview");
  const prevStepBtn = document.getElementById("prevStepBtn");
  const nextStepBtn = document.getElementById("nextStepBtn");

  function renderStage(index) {
    currentStep = (index + stages.length) % stages.length;
    const s = stages[currentStep];

    modalTabs.forEach((tab, i) => {
      tab.classList.toggle("is-active", i === currentStep);
    });

    if (inspStepPill) inspStepPill.textContent = s.pill;
    if (inspTag) inspTag.textContent = s.tag;
    if (inspTitle) inspTitle.textContent = s.title;
    if (inspDesc) inspDesc.textContent = s.desc;
    if (inspUserAction) inspUserAction.textContent = s.userAction;

    if (inspAutoList) {
      inspAutoList.innerHTML = s.autoList.map((item) => `<li>${item}</li>`).join("");
    }

    if (inspTags) {
      inspTags.innerHTML = s.tags.map((t) => `<span class="pill-tag">${t}</span>`).join("");
    }

    if (inspPreview) {
      inspPreview.innerHTML = `
        <div class="preview-card-head">
          <span class="mono-label">${s.preview.head}</span>
          <span class="mono-chip mono-chip-accent">${s.preview.badge}</span>
        </div>
        <div class="preview-stage-body">${s.preview.body}</div>
        <div class="preview-meta-bar">
          <span>${s.preview.metaLeft}</span>
          <span class="text-accent">${s.preview.metaRight}</span>
        </div>
      `;
    }
  }

  function openFlowModal(stepIndex) {
    renderStage(stepIndex);
    if (flowModal) {
      flowModal.classList.add("is-open");
      flowModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
  }

  function hideFlowModal() {
    if (flowModal) {
      flowModal.classList.remove("is-open");
      flowModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
  }

  nodeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      openFlowModal(Number(btn.dataset.step));
    });
  });

  modalTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      renderStage(Number(tab.dataset.modalStep));
    });
  });

  if (prevStepBtn) {
    prevStepBtn.addEventListener("click", () => renderStage(currentStep - 1));
  }

  if (nextStepBtn) {
    nextStepBtn.addEventListener("click", () => renderStage(currentStep + 1));
  }

  if (closeFlowModal) {
    closeFlowModal.addEventListener("click", hideFlowModal);
  }

  if (flowModal) {
    flowModal.addEventListener("click", (e) => {
      if (e.target === flowModal) hideFlowModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!flowModal || !flowModal.classList.contains("is-open")) return;
    if (e.key === "Escape") hideFlowModal();
    if (e.key === "ArrowLeft") renderStage(currentStep - 1);
    if (e.key === "ArrowRight") renderStage(currentStep + 1);
  });

  renderStage(0);

  /* ------------------------------------------------------------------------
     3. Interactive Follow-Gate IG DM Simulator
     ------------------------------------------------------------------------ */
  const keywordConfig = {
    教學: {
      reply: "已經 Send 咗去你 Inbox 啦！快啲睇下私訊領取完整教學 👇",
      linkTitle: "AI 自動出片 + OpenChat 完整教學",
      linkUrl: "automaticflowai.com/guide/openchat",
    },
    模板: {
      reply: "收到！免費自動化模板已經送到你私訊，記得 Check Inbox ✨",
      linkTitle: "Reels 高轉化私訊文案 Notion 模板",
      linkUrl: "automaticflowai.com/templates/dm-pack",
    },
    清單: {
      reply: "已私訊你啦！即刻打開 Inbox 拎走 2026 創作者工具清單 🚀",
      linkTitle: "2026 AI 自媒體自動化工具清單",
      linkUrl: "automaticflowai.com/checklist/2026",
    },
  };

  let simKeyword = "教學";
  let simFollowed = false;
  let simTimers = [];

  const kwPills = document.querySelectorAll(".kw-pill");
  const segBtns = document.querySelectorAll(".seg-btn");
  const runSimBtn = document.getElementById("runSimBtn");
  const resetSimBtn = document.getElementById("resetSimBtn");
  const simLog = document.getElementById("simLog");
  const simStatusChip = document.getElementById("simStatusChip");
  const captionKw = document.getElementById("captionKw");
  const phoneComments = document.getElementById("phoneComments");
  const phoneDm = document.getElementById("phoneDm");
  const tabComments = document.getElementById("tabComments");
  const tabDm = document.getElementById("tabDm");
  const viewComments = document.getElementById("viewComments");
  const viewDm = document.getElementById("viewDm");
  const dmDot = document.getElementById("dmDot");

  function switchPhoneView(view) {
    const isDm = view === "dm";
    tabComments.classList.toggle("is-active", !isDm);
    tabDm.classList.toggle("is-active", isDm);
    viewComments.hidden = isDm;
    viewDm.hidden = !isDm;
    if (isDm && dmDot) dmDot.hidden = true;
  }

  if (tabComments && tabDm) {
    tabComments.addEventListener("click", () => switchPhoneView("comments"));
    tabDm.addEventListener("click", () => switchPhoneView("dm"));
  }

  function clearSimTimers() {
    simTimers.forEach((id) => clearTimeout(id));
    simTimers = [];
  }

  function appendLog(text, isAccent = false) {
    const li = document.createElement("li");
    if (isAccent) li.className = "log-accent";
    li.textContent = text;
    simLog.appendChild(li);
  }

  function resetSimulator() {
    clearSimTimers();
    if (simStatusChip) {
      simStatusChip.textContent = "READY";
      simStatusChip.className = "mono-chip";
    }
    if (simLog) {
      simLog.innerHTML = `<li class="log-muted">等待觸發：點擊上方按鈕模擬觀眾喺 Reels 留言...</li>`;
    }
    if (phoneComments) {
      phoneComments.innerHTML = `
        <div class="comment-item is-dim">
          <div class="avatar-sm">AL</div>
          <div>
            <span class="c-user">alex_hk</span>
            <p>好實用！已收藏 🔥</p>
          </div>
        </div>
      `;
    }
    if (phoneDm) {
      phoneDm.innerHTML = `<div class="dm-empty">尚未收到私訊，請先喺左側模擬留言觸發。</div>`;
    }
    if (dmDot) dmDot.hidden = true;
    switchPhoneView("comments");
  }

  function deliverFinalLink(cfg) {
    const msg = document.createElement("div");
    msg.className = "dm-msg dm-msg-accent";
    msg.innerHTML = `
      <div>多謝追蹤！呢條係你專屬嘅 <strong>${cfg.linkTitle}</strong>：</div>
      <div class="dm-link-card" style="margin-top:10px;">
        <span>${cfg.linkUrl}</span>
        <span class="dm-link-badge">已送出 ✓</span>
      </div>
    `;
    phoneDm.appendChild(msg);
    if (simStatusChip) {
      simStatusChip.textContent = "DELIVERED ✓";
      simStatusChip.className = "mono-chip mono-chip-accent";
    }
  }

  function runSimulation() {
    resetSimulator();
    const cfg = keywordConfig[simKeyword];
    simLog.innerHTML = "";
    simStatusChip.textContent = "RUNNING...";
    simStatusChip.className = "mono-chip mono-chip-accent";

    // Step 1: Viewer posts comment
    appendLog(`[0.0s] Webhook 收到 Reels 留言：「${simKeyword}」`);
    const userComment = document.createElement("div");
    userComment.className = "comment-item";
    userComment.innerHTML = `
      <div class="avatar-sm">YU</div>
      <div>
        <span class="c-user">you_viewer</span>
        <p>${simKeyword}</p>
      </div>
    `;
    phoneComments.appendChild(userComment);

    // Step 2: Public reply
    simTimers.push(
      setTimeout(() => {
        appendLog(`[0.6s] 自動發送公開回覆，推高 Reels 互動率`);
        const autoReply = document.createElement("div");
        autoReply.className = "comment-item is-reply";
        autoReply.innerHTML = `
          <div class="avatar-sm avatar-accent">OC</div>
          <div>
            <span class="c-user">@your_studio</span>
            <p>${cfg.reply}</p>
          </div>
        `;
        phoneComments.appendChild(autoReply);
      }, 650)
    );

    // Step 3: Check follow status & switch to DM
    simTimers.push(
      setTimeout(() => {
        appendLog(
          `[1.2s] 查詢追蹤狀態：${simFollowed ? "已 Follow ✓" : "未 Follow → 啟動漲粉驗證鎖"}`,
          true
        );
        if (dmDot) dmDot.hidden = false;
        phoneDm.innerHTML = "";

        if (simFollowed) {
          deliverFinalLink(cfg);
          appendLog(`[1.5s] 已自動派發專屬連結，轉化完成！`, true);
        } else {
          const gateMsg = document.createElement("div");
          gateMsg.className = "dm-msg";
          gateMsg.innerHTML = `
            <div>多謝留言「${simKeyword}」！呢份資源係粉絲專屬福利，只要先 <strong>Follow @your_studio</strong>，再㩒下面個掣，我就即刻送出連結畀你 👇</div>
            <button type="button" class="dm-action-btn" id="verifyFollowBtn">
              我已完成追蹤，點此領取連結 ✓
            </button>
          `;
          phoneDm.appendChild(gateMsg);
          simStatusChip.textContent = "WAITING FOLLOW";

          const verifyBtn = document.getElementById("verifyFollowBtn");
          if (verifyBtn) {
            verifyBtn.addEventListener("click", () => {
              verifyBtn.disabled = true;
              verifyBtn.textContent = "已確認追蹤 ✓";
              appendLog(`[用戶點擊] 重新核對 Follow 狀態 → 確認已追蹤 ✓`, true);

              const userAck = document.createElement("div");
              userAck.className = "dm-msg dm-msg-user";
              userAck.textContent = "我已經 Follow 咗啦！";
              phoneDm.appendChild(userAck);

              simTimers.push(
                setTimeout(() => {
                  deliverFinalLink(cfg);
                  appendLog(`[完成] 成功漲粉 +1，並已送出專屬教學連結！`, true);
                }, 450)
              );
            });
          }
        }

        switchPhoneView("dm");
      }, 1450)
    );
  }

  kwPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      simKeyword = pill.dataset.keyword;
      kwPills.forEach((p) => p.classList.toggle("is-active", p === pill));
      if (captionKw) captionKw.textContent = `「${simKeyword}」`;
      resetSimulator();
    });
  });

  segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      simFollowed = btn.dataset.follow === "true";
      segBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      resetSimulator();
    });
  });

  if (runSimBtn) runSimBtn.addEventListener("click", runSimulation);
  if (resetSimBtn) resetSimBtn.addEventListener("click", resetSimulator);

  /* ------------------------------------------------------------------------
     4. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".faq-item");
      const willOpen = !item.classList.contains("is-open");

      document.querySelectorAll(".faq-item").forEach((el) => {
        el.classList.remove("is-open");
        const btn = el.querySelector(".faq-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
})();
