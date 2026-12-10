/* ==========================================================================
   Student Skill Exchange Programme — Main Application Logic
   ========================================================================== */

(function () {
  const RESOURCES_STORAGE_KEY = "sse_custom_resources_v1";
  const WA = window.SkillExchangeWhatsApp;

  // Merge seeded data with any user-contributed resources
  function loadResources() {
    try {
      const custom = JSON.parse(localStorage.getItem(RESOURCES_STORAGE_KEY) || "[]");
      return [...custom, ...(window.SKILL_EXCHANGE_DATA || [])];
    } catch {
      return [...(window.SKILL_EXCHANGE_DATA || [])];
    }
  }

  let resources = loadResources();
  let activeResourceId = resources[0] ? resources[0].id : null;
  let activeChapterIdx = 0;
  let playbackSpeed = "1x";
  let isPlaying = false;
  let playTimer = null;
  let playProgress = 0;

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function computePRS(item) {
    return (0.4 * item.rv + 0.3 * item.dp + 0.3 * item.aw).toFixed(1);
  }

  function showToast(msg, type = "default") {
    const container = $("#toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "wa" ? "toast-wa" : ""}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(12px)";
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     Theme & Navigation
     ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = localStorage.getItem("sse_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    $("#themeToggle").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("sse_theme", next);
    });
  }

  function initScrollAndNav() {
    const navbar = $("#navbar");
    const progressEl = $("#scrollProgress");
    const backTop = $("#backToTopBtn");
    const sections = ["hub", "prs-ai", "journey", "whatsapp-alerts", "team"];

    window.addEventListener("scroll", () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressEl.style.width = `${pct}%`;
      navbar.classList.toggle("scrolled", scrollTop > 16);
      backTop.hidden = scrollTop < 420;

      // Scroll-spy active link
      let currentSec = "hub";
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el && scrollTop >= el.offsetTop - 130) {
          currentSec = id;
        }
      });
      $$(".nav-link").forEach((link) => {
        link.classList.toggle("active", link.dataset.section === currentSec);
      });
    });

    backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // Mobile drawer
    const drawer = $("#mobileDrawer");
    const menuBtn = $("#mobileMenuBtn");
    function setDrawer(open) {
      drawer.classList.toggle("open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      menuBtn.setAttribute("aria-expanded", String(open));
    }
    menuBtn.addEventListener("click", () => setDrawer(!drawer.classList.contains("open")));
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer || e.target.classList.contains("mobile-nav-link")) setDrawer(false);
    });
  }

  function initRevealObserver() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Quick Command / Search Palette (Ctrl+K)
     ------------------------------------------------------------------------ */
  function initCommandPalette() {
    const modal = $("#cmdModal");
    const input = $("#cmdSearchInput");
    const resultsEl = $("#cmdResults");

    const staticNavItems = [
      { label: "Skill Exchange Hub (Videos & Notes)", sub: "Section • Interactive MVP", target: "#hub" },
      { label: "PRS Formula Calculator & AI Engine", sub: "Section • 0.4Rv + 0.3Dp + 0.3Aw", target: "#prs-ai" },
      { label: "Design Thinking Journey & POV/HMW", sub: "Section • INT335 Report", target: "#journey" },
      { label: "WhatsApp AI Bot & Alert Settings", sub: "Section • Connect Notifications", target: "#whatsapp-alerts" },
      { label: "LPU Team & Faculty Mentor", sub: "Section • Kamalpreet Kaur Bagral", target: "#team" }
    ];

    function renderCmd(query = "") {
      const q = query.toLowerCase().trim();
      const dynamicItems = resources.map((r) => ({
        label: `${r.courseCode}: ${r.topic}`,
        sub: `${r.semester} • ${r.unit} • Mentor: ${r.mentor}`,
        resourceId: r.id
      }));
      const combined = [...dynamicItems, ...staticNavItems].filter(
        (it) => !q || it.label.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q)
      );

      resultsEl.innerHTML = combined
        .slice(0, 8)
        .map(
          (it, i) => `
          <button class="cmd-item" data-idx="${i}">
            <span>${it.label}</span>
            <small>${it.sub}</small>
          </button>`
        )
        .join("");

      $$(".cmd-item").forEach((btn, i) => {
        btn.addEventListener("click", () => {
          const item = combined[i];
          closeCmd();
          if (item.resourceId) {
            selectResource(item.resourceId);
            document.getElementById("activeWorkspace").scrollIntoView({ behavior: "smooth" });
          } else if (item.target) {
            document.querySelector(item.target).scrollIntoView({ behavior: "smooth" });
          }
        });
      });
    }

    function openCmd() {
      modal.hidden = false;
      input.value = "";
      renderCmd("");
      setTimeout(() => input.focus(), 40);
    }

    function closeCmd() {
      modal.hidden = true;
    }

    $("#openCmdBtn").addEventListener("click", openCmd);
    $("#closeCmdBtn").addEventListener("click", closeCmd);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeCmd();
    });
    input.addEventListener("input", (e) => renderCmd(e.target.value));

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        modal.hidden ? openCmd() : closeCmd();
      } else if (e.key === "Escape" && !modal.hidden) {
        closeCmd();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Skill Hub & 3-Slot Synchronized Workspace
     ------------------------------------------------------------------------ */
  function populateCourseFilter() {
    const select = $("#courseFilter");
    const existingVal = select.value;
    const codes = [...new Set(resources.map((r) => r.courseCode))];
    select.innerHTML = `<option value="all">All Subjects</option>` + codes.map((c) => `<option value="${c}">${c}</option>`).join("");
    if (codes.includes(existingVal)) select.value = existingVal;
  }

  function renderResourceGrid() {
    const query = $("#hubSearchInput").value.toLowerCase().trim();
    const sem = $("#semesterFilter").value;
    const course = $("#courseFilter").value;
    const sortBy = $("#sortFilter").value;

    let list = resources.filter((item) => {
      const matchSem = sem === "all" || item.semester === sem;
      const matchCourse = course === "all" || item.courseCode === course;
      const matchQuery =
        !query ||
        item.topic.toLowerCase().includes(query) ||
        item.courseCode.toLowerCase().includes(query) ||
        item.courseName.toLowerCase().includes(query) ||
        item.unit.toLowerCase().includes(query) ||
        item.mentor.toLowerCase().includes(query);
      return matchSem && matchCourse && matchQuery;
    });

    list.sort((a, b) => {
      if (sortBy === "clarity") return b.rv - a.rv;
      if (sortBy === "downloads") return b.dp - a.dp;
      return Number(computePRS(b)) - Number(computePRS(a));
    });

    const grid = $("#resourceGrid");
    if (!list.length) {
      grid.innerHTML = `<div class="card"><p>No matching modules found. Try clearing filters or contribute a new topic!</p></div>`;
      return;
    }

    grid.innerHTML = list
      .map((item) => {
        const prs = computePRS(item);
        const isActive = item.id === activeResourceId;
        return `
        <article class="card resource-card ${isActive ? "active" : ""}" data-id="${item.id}" tabindex="0">
          <div>
            <div class="res-top">
              <span class="res-code">${item.courseCode} • ${item.unit}</span>
              <span class="res-prs">PRS ${prs}</span>
            </div>
            <h3>${item.topic}</h3>
            <p class="res-desc">${item.description}</p>
          </div>
          <div class="res-footer">
            <span>👤 ${item.mentor}</span>
            <span>${item.semester}</span>
          </div>
        </article>`;
      })
      .join("");

    $$(".resource-card").forEach((card) => {
      card.addEventListener("click", () => selectResource(card.dataset.id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectResource(card.dataset.id);
        }
      });
    });

    $("#statTutorials").textContent = String(resources.length);
  }

  function stopPlayback() {
    isPlaying = false;
    clearInterval(playTimer);
    playTimer = null;
    const icon = $("#playIcon");
    if (icon) icon.textContent = "▶";
  }

  function selectResource(id) {
    activeResourceId = id;
    activeChapterIdx = 0;
    playProgress = 0;
    stopPlayback();
    renderResourceGrid();
    renderActiveWorkspace();
  }

  function renderActiveWorkspace() {
    const item = resources.find((r) => r.id === activeResourceId) || resources[0];
    if (!item) return;

    const prs = computePRS(item);
    $("#wsCourseBadge").textContent = `${item.courseCode} • ${item.unit} • ${item.semester}`;
    $("#wsTopicTitle").textContent = item.topic;
    $("#wsMentorMeta").textContent = `Peer Mentor: ${item.mentor} • PRS Score: ${prs}/100 (Rv:${item.rv} Dp:${item.dp} Aw:${item.aw})`;
    $("#wsUpvoteCount").textContent = String(item.upvotes);

    // Slot 1: Video Chapters
    const chapters = item.chapters || [];
    const curChap = chapters[activeChapterIdx] || { title: item.topic, time: "00:00", caption: item.description };
    $("#videoCurrentChapter").textContent = `Chapter ${activeChapterIdx + 1} • ${curChap.time} (${playbackSpeed})`;
    $("#videoCaptionBar").textContent = curChap.caption;
    $("#videoProgressFill").style.width = `${playProgress}%`;

    $("#chapterList").innerHTML = chapters
      .map(
        (ch, idx) => `
      <button class="chapter-btn ${idx === activeChapterIdx ? "active" : ""}" data-idx="${idx}">
        <span>${idx + 1}. ${ch.title}</span>
        <span class="chapter-time">${ch.time}</span>
      </button>`
      )
      .join("");

    $$(".chapter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeChapterIdx = Number(btn.dataset.idx);
        playProgress = Math.round(((activeChapterIdx + 1) / Math.max(1, chapters.length)) * 100);
        renderActiveWorkspace();
      });
    });

    // Slot 2: Notes PDF Slot
    $("#notesFileName").textContent = item.notesFileName;
    $("#notesTitle").textContent = `${item.courseCode} Structured Revision Notes`;
    $("#notesKeyPoints").innerHTML = (item.keyPoints || []).map((pt) => `<li>${pt}</li>`).join("");
    $("#notesFormulaBox").textContent = item.formula;
    $("#notesHelpfulCount").textContent = String(item.helpful);

    // Slot 3: WhatsApp Bridge
    $("#waGroupName").textContent = item.waGroupName;
    const feed = $("#waChatFeed");
    feed.innerHTML = "";
    (item.seedChat || []).forEach((m) => appendChatBubble(feed, m.sender, m.name, m.text));
  }

  function appendChatBubble(container, senderType, name, text) {
    const div = document.createElement("div");
    div.className = `chat-msg ${senderType === "user" ? "user" : "bot"}`;
    div.innerHTML = `<span class="msg-sender">${name}</span><span></span>`;
    div.querySelector("span:last-child").textContent = text;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
  }

  function initWorkspaceControls() {
    $("#hubSearchInput").addEventListener("input", renderResourceGrid);
    $("#semesterFilter").addEventListener("change", renderResourceGrid);
    $("#courseFilter").addEventListener("change", renderResourceGrid);
    $("#sortFilter").addEventListener("change", renderResourceGrid);
    $("#resetFiltersBtn").addEventListener("click", () => {
      $("#hubSearchInput").value = "";
      $("#semesterFilter").value = "all";
      $("#courseFilter").value = "all";
      $("#sortFilter").value = "prs";
      renderResourceGrid();
    });

    // Playback simulation
    $("#videoPlayToggle").addEventListener("click", () => {
      if (isPlaying) {
        stopPlayback();
        return;
      }
      isPlaying = true;
      $("#playIcon").textContent = "❚❚";
      const speedMult = parseFloat(playbackSpeed) || 1;
      playTimer = setInterval(() => {
        playProgress += 4 * speedMult;
        if (playProgress >= 100) {
          playProgress = 0;
          const item = resources.find((r) => r.id === activeResourceId);
          if (item && item.chapters && item.chapters.length) {
            activeChapterIdx = (activeChapterIdx + 1) % item.chapters.length;
            renderActiveWorkspace();
          }
        }
        $("#videoProgressFill").style.width = `${Math.min(100, playProgress)}%`;
      }, 300);
    });

    $$(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        playbackSpeed = btn.dataset.speed;
        $$(".speed-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderActiveWorkspace();
      });
    });

    // Upvote Clarity & Helpful Notes
    $("#wsUpvoteBtn").addEventListener("click", () => {
      const item = resources.find((r) => r.id === activeResourceId);
      if (!item) return;
      item.upvotes += 1;
      item.rv = Math.min(100, item.rv + 1);
      renderActiveWorkspace();
      renderResourceGrid();
      showToast(`Upvoted clarity for ${item.courseCode}!`);
    });

    $("#helpfulNotesBtn").addEventListener("click", () => {
      const item = resources.find((r) => r.id === activeResourceId);
      if (!item) return;
      item.helpful += 1;
      item.dp = Math.min(100, item.dp + 1);
      renderActiveWorkspace();
      renderResourceGrid();
      showToast("Marked revision sheet as helpful!");
    });

    // Download Study Sheet (.txt)
    $("#downloadNotesBtn").addEventListener("click", () => {
      const item = resources.find((r) => r.id === activeResourceId);
      if (!item) return;
      const content = [
        `STUDENT SKILL EXCHANGE PROGRAMME — LOVELY PROFESSIONAL UNIVERSITY (INT335)`,
        `Course: ${item.courseCode} - ${item.courseName} (${item.semester}, ${item.unit})`,
        `Topic: ${item.topic}`,
        `Peer Mentor: ${item.mentor}`,
        `PRS Score: ${computePRS(item)}/100`,
        ``,
        `KEY REVISION POINTS:`,
        ...(item.keyPoints || []).map((p, i) => `${i + 1}. ${p}`),
        ``,
        `CORE FORMULA / RULE:`,
        item.formula,
        ``,
        item.aiSummary
      ].join("\n");

      const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.notesFileName || "StudySheet.txt";
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Downloaded ${item.notesFileName}`);
    });

    $("#aiSummarizeBtn").addEventListener("click", () => {
      const item = resources.find((r) => r.id === activeResourceId);
      if (item) showToast(item.aiSummary);
    });

    // Workspace WhatsApp alert button
    $("#wsNotifyBtn").addEventListener("click", async () => {
      const item = resources.find((r) => r.id === activeResourceId);
      if (!item) return;
      const res = await WA.dispatchAlert(
        `Study Session Alert: ${item.courseCode}`,
        `Topic: ${item.topic} (Mentor: ${item.mentor})`,
        { event: "topic_shared" }
      );
      renderAlertLogs();
      showToast(res.detail, "wa");
    });

    // Slot 3 WhatsApp AI Chat Form
    $("#waSlotChatForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const input = $("#waSlotInput");
      const text = input.value.trim();
      if (!text) return;
      const feed = $("#waChatFeed");
      const item = resources.find((r) => r.id === activeResourceId);
      appendChatBubble(feed, "user", "You", text);
      input.value = "";

      setTimeout(async () => {
        const reply = WA.generateBotReply(text, item, resources);
        appendChatBubble(feed, "bot", "WhatsApp AI Bot", reply);

        const settings = WA.getSettings();
        if (settings.autoNotify && settings.mode !== "wame") {
          const res = await WA.dispatchAlert(`New Doubt in ${item ? item.courseCode : "Hub"}`, text, {
            event: "student_doubt",
            openWindow: false
          });
          renderAlertLogs();
          if (res.ok) showToast("Forwarded doubt alert to WhatsApp!", "wa");
        }
      }, 320);
    });
  }

  /* ------------------------------------------------------------------------
     PRS Calculator & Design Thinking Tabs
     ------------------------------------------------------------------------ */
  function initPRSAndTabs() {
    const sRv = $("#sliderRv");
    const sDp = $("#sliderDp");
    const sAw = $("#sliderAw");

    function updatePRS() {
      const rv = Number(sRv.value);
      const dp = Number(sDp.value);
      const aw = Number(sAw.value);
      $("#valRv").textContent = rv;
      $("#valDp").textContent = dp;
      $("#valAw").textContent = aw;
      const score = 0.4 * rv + 0.3 * dp + 0.3 * aw;
      $("#prsComputed").textContent = score.toFixed(1);

      const badge = $("#prsTierBadge");
      if (score >= 85) badge.textContent = "Top Peer Resource";
      else if (score >= 65) badge.textContent = "Verified Helpful";
      else badge.textContent = "Needs Peer Review";
    }

    [sRv, sDp, sAw].forEach((el) => el.addEventListener("input", updatePRS));
    updatePRS();

    $$(".dt-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$(".dt-tab").forEach((t) => {
          t.classList.toggle("active", t === tab);
          t.setAttribute("aria-selected", String(t === tab));
        });
        $$(".dt-panel").forEach((p) => p.classList.toggle("active", p.id === tab.dataset.tab));
      });
    });
  }

  /* ------------------------------------------------------------------------
     WhatsApp AI Bot Section, Floating Widget & Alert Settings
     ------------------------------------------------------------------------ */
  function renderAlertLogs() {
    const list = $("#alertLogList");
    const logs = WA.getAlertLogs();
    if (!logs.length) {
      list.innerHTML = `<li>No alerts sent yet. Click "Send Test WhatsApp Alert" to try it!</li>`;
      return;
    }
    list.innerHTML = logs
      .map((l) => `<li><strong>[${l.time}] ${l.mode}</strong> — ${l.status}: ${l.summary}</li>`)
      .join("");
  }

  function initWhatsAppUI() {
    const settings = WA.getSettings();
    const phoneInput = $("#waTargetPhone");
    const modeSelect = $("#waAlertMode");
    const keyInput = $("#callmebotApiKey");
    const webhookInput = $("#waWebhookUrl");
    const autoCheck = $("#autoNotifyUploads");

    phoneInput.value = settings.phone;
    modeSelect.value = settings.mode;
    keyInput.value = settings.callmebotKey;
    webhookInput.value = settings.webhookUrl;
    autoCheck.checked = settings.autoNotify;

    function syncConditionalFields() {
      const m = modeSelect.value;
      $("#callmebotKeyGroup").hidden = m !== "callmebot";
      $("#webhookUrlGroup").hidden = m !== "webhook";
      $("#waConnectionBadge").textContent =
        m === "webhook" ? "Webhook Ready" : m === "callmebot" ? "Auto API Ready" : "wa.me Ready";
    }
    syncConditionalFields();
    modeSelect.addEventListener("change", syncConditionalFields);

    $("#waSettingsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      WA.saveSettings({
        phone: phoneInput.value.trim(),
        mode: modeSelect.value,
        callmebotKey: keyInput.value.trim(),
        webhookUrl: webhookInput.value.trim(),
        autoNotify: autoCheck.checked
      });
      syncConditionalFields();
      showToast("WhatsApp alert settings saved!", "wa");
    });

    async function sendTestAlert() {
      // Save current form values before dispatching test
      WA.saveSettings({
        phone: phoneInput.value.trim(),
        mode: modeSelect.value,
        callmebotKey: keyInput.value.trim(),
        webhookUrl: webhookInput.value.trim(),
        autoNotify: autoCheck.checked
      });
      const res = await WA.dispatchAlert(
        "Test Alert from Student Skill Exchange",
        "Your website is connected to WhatsApp alerts! Students can now notify you on doubts and uploads.",
        { event: "test_alert" }
      );
      renderAlertLogs();
      showToast(res.detail, "wa");
    }

    $("#sendTestAlertBtn").addEventListener("click", sendTestAlert);
    $("#triggerQuickTestAlert").addEventListener("click", sendTestAlert);
    $("#clearAlertLogBtn").addEventListener("click", () => {
      WA.clearAlertLogs();
      renderAlertLogs();
    });

    renderAlertLogs();

    // Showcase Bot & Floating Bot
    const showcaseFeed = $("#waShowcaseMessages");
    const floatingFeed = $("#floatingBotMessages");
    const welcomeText =
      "Hello! I am the Student Skill Exchange WhatsApp AI Bot. Ask about AVL rotations, BCNF normalization, Banker's algorithm, Eigenvalues, or React hooks!";

    appendChatBubble(showcaseFeed, "bot", "SkillExchange AI Bot", welcomeText);
    appendChatBubble(floatingFeed, "bot", "SkillExchange AI Bot", welcomeText);

    function wireBotForm(formSel, inputSel, feedEl) {
      $(formSel).addEventListener("submit", (e) => {
        e.preventDefault();
        const inp = $(inputSel);
        const q = inp.value.trim();
        if (!q) return;
        appendChatBubble(feedEl, "user", "You", q);
        inp.value = "";
        setTimeout(() => {
          const item = resources.find((r) => r.id === activeResourceId);
          const reply = WA.generateBotReply(q, item, resources);
          appendChatBubble(feedEl, "bot", "SkillExchange AI Bot", reply);
        }, 280);
      });
    }

    wireBotForm("#waShowcaseForm", "#waShowcaseInput", showcaseFeed);
    wireBotForm("#floatingBotForm", "#floatingBotInput", floatingFeed);

    const popover = $("#floatingChatPopover");
    $("#toggleFloatingChatBtn").addEventListener("click", () => {
      popover.hidden = !popover.hidden;
      if (!popover.hidden) $("#floatingBotInput").focus();
    });
    $("#closeFloatingChat").addEventListener("click", () => (popover.hidden = true));
    $("#heroOpenWaBotBtn").addEventListener("click", () => {
      document.getElementById("whatsapp-alerts").scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     Contribute Modal & Share Link
     ------------------------------------------------------------------------ */
  function initContributeAndShare() {
    const modal = $("#contributeModal");
    const openModal = () => (modal.hidden = false);
    const closeModal = () => (modal.hidden = true);

    $("#openContributeBtn").addEventListener("click", openModal);
    $("#mobileContributeBtn").addEventListener("click", () => {
      $("#mobileDrawer").classList.remove("open");
      openModal();
    });
    $("#closeContributeBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    $("#contributeForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const courseCode = $("#contribCourse").value.trim().toUpperCase();
      const semester = $("#contribSemester").value;
      const topic = $("#contribTopic").value.trim();
      const mentor = $("#contribMentor").value.trim();
      const unit = $("#contribUnit").value.trim();
      const summaryLines = $("#contribSummary")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const newItem = {
        id: `custom-${Date.now()}`,
        semester,
        courseCode,
        courseName: `${courseCode} Peer Module`,
        unit,
        topic,
        mentor,
        description: `Peer-contributed walkthrough for ${topic} (${unit}).`,
        rv: 88,
        dp: 86,
        aw: 85,
        upvotes: 1,
        helpful: 1,
        notesFileName: `${courseCode}_${unit.replace(/\s+/g, "")}_Notes.txt`,
        chapters: [
          { title: "Core Concept Walkthrough", time: "00:00", caption: summaryLines[0] || topic },
          { title: "Worked Problem Example", time: "04:30", caption: summaryLines[1] || "Step-by-step practice." }
        ],
        keyPoints: summaryLines.length ? summaryLines : [topic],
        formula: summaryLines[0] || topic,
        aiSummary: `AI Transcript Summary: ${summaryLines.join(" • ")}`,
        waGroupName: `${courseCode} Doubt Hub`,
        seedChat: [
          { sender: "bot", name: "WhatsApp AI Bot", text: `New peer contribution added by ${mentor}! Ask doubts below.` }
        ]
      };

      const savedCustom = JSON.parse(localStorage.getItem(RESOURCES_STORAGE_KEY) || "[]");
      savedCustom.unshift(newItem);
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(savedCustom));

      resources = loadResources();
      populateCourseFilter();
      selectResource(newItem.id);
      closeModal();
      e.target.reset();
      showToast(`Published "${topic}"! +10 Mentor Credits earned.`);

      const settings = WA.getSettings();
      if (settings.autoNotify) {
        const res = await WA.dispatchAlert(
          `New Peer Skill Shared: ${courseCode}`,
          `${mentor} uploaded "${topic}" (${semester} • ${unit}).`,
          { event: "new_contribution", openWindow: false }
        );
        renderAlertLogs();
        if (res.ok) showToast("WhatsApp notification dispatched!", "wa");
      }
    });

    $("#shareProjectBtn").addEventListener("click", async () => {
      const shareData = {
        title: "Student Skill Exchange Programme — LPU",
        text: "Check out our Student Skill Exchange Programme website (Peer Video Tutorials, PDF Notes & WhatsApp AI Doubt Bot):",
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {
          // fallback to clipboard
        }
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Project link copied to clipboard! Share it anywhere.");
      } else {
        showToast(`Share URL: ${window.location.href}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initScrollAndNav();
    initRevealObserver();
    initCommandPalette();
    populateCourseFilter();
    renderResourceGrid();
    renderActiveWorkspace();
    initWorkspaceControls();
    initPRSAndTabs();
    initWhatsAppUI();
    initContributeAndShare();
  });
})();
