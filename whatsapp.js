/* ==========================================================================
   WhatsApp AI Doubt Bot Engine & Real-Time Alert Dispatcher
   ========================================================================== */

(function () {
  const SETTINGS_KEY = "sse_wa_settings_v1";
  const LOG_KEY = "sse_wa_alert_log_v1";

  const DEFAULT_SETTINGS = {
    phone: "",
    mode: "wame", // "wame" | "callmebot" | "webhook"
    callmebotKey: "",
    webhookUrl: "",
    autoNotify: true
  };

  function getSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
      return { ...DEFAULT_SETTINGS, ...saved };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(next) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }

  function getAlertLogs() {
    try {
      return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function appendAlertLog(entry) {
    const logs = getAlertLogs();
    logs.unshift({
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      ...entry
    });
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, 20)));
    return logs.slice(0, 20);
  }

  function clearAlertLogs() {
    localStorage.removeItem(LOG_KEY);
  }

  /**
   * Matches a student's natural-language doubt against the Skill Exchange knowledge base
   * and returns a structured AI Bot response with video timestamp & PDF reference.
   */
  function generateBotReply(query, activeResource, allResources) {
    const q = (query || "").toLowerCase().trim();
    const list = allResources || window.SKILL_EXCHANGE_DATA || [];

    // Direct keyword rules for common college doubts
    if (q.includes("prs") || q.includes("score") || q.includes("rank")) {
      return "📊 PRS Formula: PRS = 0.4·Rv (Video Clarity) + 0.3·Dp (PDF Utility) + 0.3·Aw (WhatsApp Responsiveness). Try the interactive calculator in the PRS & AI section!";
    }
    if (q.includes("ll") || q.includes("lr") || q.includes("rl") || q.includes("rotation") || q.includes("balance")) {
      return "🌲 AVL Rotation Match (CSE205): Check Chapter 'Double Rotations (LR & RL)' at 08:20 in the AVL Tutorial, and download CSE205_AVL_Rotations_Notes.txt. Remember: BF = h(Left) - h(Right) ∈ {-1, 0, +1}.";
    }
    if (q.includes("bcnf") || q.includes("3nf") || q.includes("2nf") || q.includes("normal")) {
      return "🗄️ Normalization Match (CSE306): Jump to 04:40 (2NF & 3NF Rules) or 09:15 (BCNF Check). Rule: In BCNF, every non-trivial FD X → Y requires X to be a Super Key.";
    }
    if (q.includes("banker") || q.includes("round robin") || q.includes("scheduling") || q.includes("srtf")) {
      return "⚙️ OS Match (CSE316): Watch 05:10 for Round Robin Gantt shortcuts or 10:05 for Banker's Safety Matrix (Need = Max - Allocation).";
    }
    if (q.includes("eigen") || q.includes("cayley") || q.includes("matrix")) {
      return "📐 Math Match (MTH174): Watch 00:00 for 3×3 Characteristic Equation shortcut (λ³ - tr(A)λ² + ΣMᵢᵢλ - det(A) = 0) and 08:40 for Cayley-Hamilton inverse.";
    }
    if (q.includes("pov") || q.includes("hmw") || q.includes("empathy") || q.includes("design thinking")) {
      return "💡 Design Thinking Match (INT335): Check 04:15 for POV = [User] + [Need] + [Insight], and 07:50 for framing How Might We prompts.";
    }
    if (q.includes("react") || q.includes("hook") || q.includes("firebase") || q.includes("webhook")) {
      return "⚛️ Web & Bot Match (INT222): Jump to 05:00 for useEffect patterns or 09:30 for connecting frontend events to a WhatsApp Node.js webhook.";
    }

    // Score best matching resource across titles, tags, chapters, and key points
    const words = q.split(/\s+/).filter((w) => w.length > 2);
    let best = activeResource || list[0];
    let bestScore = 0;

    list.forEach((item) => {
      const haystack = [
        item.courseCode,
        item.courseName,
        item.topic,
        item.description,
        item.formula,
        ...(item.keyPoints || []),
        ...(item.chapters || []).map((c) => c.title + " " + c.caption)
      ]
        .join(" ")
        .toLowerCase();

      let score = 0;
      words.forEach((w) => {
        if (haystack.includes(w)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = item;
      }
    });

    if (best && bestScore > 0) {
      const chap = best.chapters && best.chapters[0] ? best.chapters[0] : { title: best.topic, time: "00:00" };
      return `🤖 Matched ${best.courseCode} (${best.topic}): Watch "${chap.title}" at ${chap.time}. Key formula: ${best.formula}. Study sheet: ${best.notesFileName}.`;
    }

    return `🤖 I logged your doubt ("${query}") for ${activeResource ? activeResource.courseCode : "peer mentors"}. Want to send a WhatsApp alert to notify your mentor right now?`;
  }

  /**
   * Dispatches a notification/alert to WhatsApp using the user's configured delivery mode.
   */
  async function dispatchAlert(title, message, options = {}) {
    const settings = getSettings();
    const cleanPhone = (settings.phone || "").replace(/[^\d]/g, "");
    const fullText = `[SkillExchange Alert] ${title}\n${message}\nLink: ${window.location.href}`;

    if (settings.mode === "callmebot") {
      if (!cleanPhone || !settings.callmebotKey) {
        return {
          ok: false,
          mode: "callmebot",
          detail: "Add your WhatsApp number and CallMeBot API key in the WhatsApp Bot section first."
        };
      }
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(cleanPhone)}&text=${encodeURIComponent(fullText)}&apikey=${encodeURIComponent(settings.callmebotKey)}`;
      try {
        // no-cors allows static GitHub Pages sites to fire CallMeBot GET notifications cleanly
        await fetch(url, { mode: "no-cors" });
        appendAlertLog({ mode: "CallMeBot API", status: "Dispatched", summary: title });
        return { ok: true, mode: "callmebot", detail: "Alert sent via CallMeBot WhatsApp API!" };
      } catch (err) {
        appendAlertLog({ mode: "CallMeBot API", status: "Failed", summary: err.message });
        return { ok: false, mode: "callmebot", detail: "Network error sending CallMeBot alert." };
      }
    }

    if (settings.mode === "webhook") {
      if (!settings.webhookUrl) {
        return {
          ok: false,
          mode: "webhook",
          detail: "Enter your WhatsApp AI Bot Webhook URL in the WhatsApp Bot section first."
        };
      }
      try {
        const res = await fetch(settings.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: options.event || "skill_exchange_alert",
            title,
            message,
            to: cleanPhone || undefined,
            pageUrl: window.location.href,
            timestamp: new Date().toISOString()
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        appendAlertLog({ mode: "Bot Webhook", status: "Delivered", summary: title });
        return { ok: true, mode: "webhook", detail: "Alert delivered to WhatsApp Bot Webhook!" };
      } catch (err) {
        appendAlertLog({ mode: "Bot Webhook", status: "Error", summary: `${title} (${err.message})` });
        return { ok: false, mode: "webhook", detail: `Webhook error: ${err.message}` };
      }
    }

    // Default: Direct wa.me click-to-send
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(fullText)}`
      : `https://wa.me/?text=${encodeURIComponent(fullText)}`;
    appendAlertLog({ mode: "Direct wa.me", status: "Ready/Opened", summary: title });
    if (options.openWindow !== false) {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
    return { ok: true, mode: "wame", url: waUrl, detail: "Opened WhatsApp message composer with alert details!" };
  }

  window.SkillExchangeWhatsApp = {
    getSettings,
    saveSettings,
    getAlertLogs,
    clearAlertLogs,
    generateBotReply,
    dispatchAlert
  };
})();
