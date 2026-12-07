(function () {
  "use strict";

  const SCHEDULE_STORAGE_KEY = "pwd_2026_2_presentation_slots_v1";
  const DRAW_STATE_KEY = "pwd_2026_2_webgl_draw_state_v1";
  const SYNC_CHANNEL_NAME = "pwd_2026_2_schedule_sync";

  const START_MINUTES = 16 * 60 + 30;
  const SLOT_MINUTES = 10;
  const SLOTS_PER_DAY = 18;

  const DAYS = [
    { id: "day1", tag: "DAY 1", shortDate: "12월 7일 (월)", dateLabel: "2026년 12월 7일 (월)", globalOffset: 0 },
    { id: "day2", tag: "DAY 2", shortDate: "12월 14일 (월)", dateLabel: "2026년 12월 14일 (월)", globalOffset: 18 }
  ];

  // 36명 기본 테스트 명단 (test-students-36.csv와 동일)
  const DEFAULT_TEST_STUDENTS = [
    { id: "202120412", name: "김민준", topic: "" },
    { id: "202120835", name: "이서연", topic: "" },
    { id: "202220118", name: "박도윤", topic: "" },
    { id: "202220347", name: "최지우", topic: "" },
    { id: "202220591", name: "정하준", topic: "" },
    { id: "202220764", name: "강서윤", topic: "" },
    { id: "202220902", name: "조은우", topic: "" },
    { id: "202221145", name: "윤지호", topic: "" },
    { id: "202221388", name: "장수아", topic: "" },
    { id: "202221623", name: "임시우", topic: "" },
    { id: "202320104", name: "한예진", topic: "" },
    { id: "202320256", name: "오준서", topic: "" },
    { id: "202320419", name: "서하은", topic: "" },
    { id: "202320582", name: "신유준", topic: "" },
    { id: "202320745", name: "권채원", topic: "" },
    { id: "202320891", name: "황현우", topic: "" },
    { id: "202321034", name: "안소율", topic: "" },
    { id: "202321198", name: "송건우", topic: "" },
    { id: "202321362", name: "전다은", topic: "" },
    { id: "202321517", name: "홍승현", topic: "" },
    { id: "202321689", name: "유지민", topic: "" },
    { id: "202321843", name: "고태윤", topic: "" },
    { id: "202420058", name: "문서현", topic: "" },
    { id: "202420192", name: "양지훈", topic: "" },
    { id: "202420341", name: "손아린", topic: "" },
    { id: "202420487", name: "배우진", topic: "" },
    { id: "202420629", name: "백하린", topic: "" },
    { id: "202420774", name: "허준혁", topic: "" },
    { id: "202420916", name: "남윤서", topic: "" },
    { id: "202421058", name: "심도현", topic: "" },
    { id: "202421203", name: "노시은", topic: "" },
    { id: "202421349", name: "하민재", topic: "" },
    { id: "202421495", name: "곽수빈", topic: "" },
    { id: "202421641", name: "성주원", topic: "" },
    { id: "202421788", name: "차예린", topic: "" },
    { id: "202421934", name: "구태현", topic: "" }
  ];

  // Utility helpers
  function secureRandom() {
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function formatTime(totalMinutes) {
    const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const m = String(totalMinutes % 60).padStart(2, "0");
    return `${h}:${m}`;
  }

  function getSlotTimeRange(slotIdx) {
    const s = START_MINUTES + slotIdx * SLOT_MINUTES;
    return `${formatTime(s)} – ${formatTime(s + SLOT_MINUTES)}`;
  }

  function getSlotStartTime(slotIdx) {
    return formatTime(START_MINUTES + slotIdx * SLOT_MINUTES);
  }

  function createEmptySchedule() {
    const data = {};
    DAYS.forEach((d) => {
      data[d.id] = Array.from({ length: SLOTS_PER_DAY }, () => ({
        presenter: "",
        topic: "",
        status: "wait"
      }));
    });
    return data;
  }

  function encodeSyncPayload(schedule) {
    const compact = {
      d1: schedule.day1.map((s) => [s.presenter || "", s.topic || "", s.status || "wait"]),
      d2: schedule.day2.map((s) => [s.presenter || "", s.topic || "", s.status || "wait"])
    };
    const bytes = new TextEncoder().encode(JSON.stringify(compact));
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function parseStudentLines(text) {
    const lines = String(text || "")
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    const parsed = [];
    const seenIds = new Set();

    lines.forEach((line, idx) => {
      // Skip common CSV headers
      if (idx === 0 && /^(학번|student|id)\b/i.test(line)) return;

      let parts;
      if (line.includes(",") || line.includes("\t") || line.includes("/")) {
        parts = line.split(/\s*[,\t/]\s*/).filter(Boolean);
      } else {
        parts = line.split(/\s+/).filter(Boolean);
      }

      if (parts.length === 0) return;

      let id = "";
      let name = "";
      let topic = "";

      if (parts.length === 1) {
        id = `S${String(parsed.length + 1).padStart(3, "0")}`;
        name = parts[0];
      } else {
        id = parts[0].replace(/^"|"$/g, "").trim();
        name = parts[1].replace(/^"|"$/g, "").trim();
        topic = parts.slice(2).join(" / ").replace(/^"|"$/g, "").trim();
      }

      if (!name) return;
      if (seenIds.has(id)) {
        id = `${id}-${parsed.length + 1}`;
      }
      seenIds.add(id);
      parsed.push({ id, name, topic });
    });

    return parsed.slice(0, SLOTS_PER_DAY * 2);
  }

  function studentsToText(list) {
    return list
      .map((s) => (s.topic ? `${s.id}, ${s.name}, ${s.topic}` : `${s.id}, ${s.name}`))
      .join("\n");
  }

  // BroadcastChannel for live sync with presentation-schedule.html
  let syncChannel = null;
  try {
    if ("BroadcastChannel" in window) {
      syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    }
  } catch {
    syncChannel = null;
  }

  // ============================================================================
  // App State
  // ============================================================================
  let classRoster = [];
  let roster = [];
  let scheduleData = createEmptySchedule();
  let history = []; // [{ dayId, slotIdx, student, color }]
  let orderMode = "mystery"; // mystery | sequential
  let speedMode = "normal";  // dramatic | normal | turbo
  let autoRun = false;
  let sideFilter = "all";    // all | day1 | day2
  let pinnedSlot = null;     // { dayId, slotIdx } manually clicked by user
  let activeSlot = null;     // { dayId, slotIdx } currently being drawn
  let isScrambling = false;
  let autoTimerId = null;
  let lastFilledKey = null;

  // DOM References
  const stageWrap = document.getElementById("stageWrap");
  const webglCanvas = document.getElementById("webglCanvas");
  const overlayCanvas = document.getElementById("overlayCanvas");

  const remainingCountEl = document.getElementById("remainingCount");
  const assignedCountEl = document.getElementById("assignedCount");
  const targetSlotCard = document.getElementById("targetSlotCard");
  const targetDayBadge = document.getElementById("targetDayBadge");
  const targetSpecialTag = document.getElementById("targetSpecialTag");
  const targetSlotMain = document.getElementById("targetSlotMain");
  const targetSlotSub = document.getElementById("targetSlotSub");
  const stageStateLabel = document.getElementById("stageStateLabel");
  const contenderList = document.getElementById("contenderList");

  const winnerOverlay = document.getElementById("winnerOverlay");
  const winnerSlotPill = document.getElementById("winnerSlotPill");
  const winnerOrbBadge = document.getElementById("winnerOrbBadge");
  const winnerNameEl = document.getElementById("winnerName");
  const winnerIdEl = document.getElementById("winnerId");
  const nextRoundBtn = document.getElementById("nextRoundBtn");
  const redrawSlotBtn = document.getElementById("redrawSlotBtn");
  const winnerOpenScheduleBtn = document.getElementById("winnerOpenScheduleBtn");

  const drawBtn = document.getElementById("drawBtn");
  const instantFinishBtn = document.getElementById("instantFinishBtn");
  const autoRunBtn = document.getElementById("autoRunBtn");
  const soundBtn = document.getElementById("soundBtn");
  const undoBtn = document.getElementById("undoBtn");
  const rosterBtn = document.getElementById("rosterBtn");
  const resetAllBtn = document.getElementById("resetAllBtn");

  const countDay1El = document.getElementById("countDay1");
  const countDay2El = document.getElementById("countDay2");
  const slotsScroll = document.getElementById("slotsScroll");
  const syncTimeLabel = document.getElementById("syncTimeLabel");

  const rosterModal = document.getElementById("rosterModal");
  const rosterTextarea = document.getElementById("rosterTextarea");
  const rosterCountPill = document.getElementById("rosterCountPill");
  const csvFileInput = document.getElementById("csvFileInput");
  const loadClassRosterBtn = document.getElementById("loadClassRosterBtn");

  const finaleModal = document.getElementById("finaleModal");
  const finaleDay1Count = document.getElementById("finaleDay1Count");
  const finaleDay2Count = document.getElementById("finaleDay2Count");
  const finaleSub = document.getElementById("finaleSub");

  // Audio & WebGL Engine
  const audio = new window.ProceduralAudio();
  let engine = null;

  // ============================================================================
  // Storage & Sync
  // ============================================================================
  function saveAllAndSync(justUpdatedSlot = null) {
    try {
      localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(scheduleData));
      localStorage.setItem(
        DRAW_STATE_KEY,
        JSON.stringify({ roster, history, orderMode, speedMode })
      );
      const now = new Date();
      const ts = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
      syncTimeLabel.textContent = `동기화됨 (${ts})`;
    } catch {
      syncTimeLabel.textContent = "메모리 모드";
    }

    if (syncChannel) {
      try {
        syncChannel.postMessage({
          type: "schedule-sync",
          scheduleData,
          updatedSlot: justUpdatedSlot
        });
      } catch {
        // ignore
      }
    }
  }

  async function loadClassRoster() {
    if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return [];

    try {
      const response = await fetch("students.csv", { cache: "no-store" });
      if (!response.ok) return [];
      return parseStudentLines(await response.text());
    } catch {
      return [];
    }
  }

  function loadSavedSession() {
    const defaultRoster = classRoster.length ? classRoster : DEFAULT_TEST_STUDENTS;
    roster = defaultRoster;
    try {
      const rawDraw = localStorage.getItem(DRAW_STATE_KEY);
      if (rawDraw) {
        const parsed = JSON.parse(rawDraw);
        const unstartedSample = classRoster.length > 0 && !parsed.history?.length &&
          parsed.roster?.length === DEFAULT_TEST_STUDENTS.length &&
          DEFAULT_TEST_STUDENTS.every((student, index) => {
            const saved = parsed.roster[index];
            return saved?.id === student.id && saved.name === student.name && !saved.topic;
          });
        if (Array.isArray(parsed.roster) && parsed.roster.length > 0 && !unstartedSample) {
          roster = parsed.roster;
        }
        if (Array.isArray(parsed.history)) {
          history = parsed.history;
        }
        if (parsed.orderMode === "mystery" || parsed.orderMode === "sequential") {
          orderMode = parsed.orderMode;
        }
        if (["dramatic", "normal", "turbo"].includes(parsed.speedMode)) {
          speedMode = parsed.speedMode;
        }
      }

      const rawSched = localStorage.getItem(SCHEDULE_STORAGE_KEY);
      if (rawSched && history.length > 0) {
        const parsedSched = JSON.parse(rawSched);
        const base = createEmptySchedule();
        DAYS.forEach((day) => {
          if (Array.isArray(parsedSched[day.id])) {
            base[day.id] = base[day.id].map((_, idx) => ({
              presenter: parsedSched[day.id][idx]?.presenter || "",
              topic: parsedSched[day.id][idx]?.topic || "",
              status: parsedSched[day.id][idx]?.status || "wait"
            }));
          }
        });
        scheduleData = base;
      } else {
        // Fresh session: ensure clean schedule aligned with history
        scheduleData = createEmptySchedule();
        history.forEach((h) => {
          if (scheduleData[h.dayId]?.[h.slotIdx]) {
            scheduleData[h.dayId][h.slotIdx].presenter = `${h.student.id} ${h.student.name}`;
            if (h.student.topic) scheduleData[h.dayId][h.slotIdx].topic = h.student.topic;
          }
        });
      }
    } catch {
      roster = defaultRoster;
      scheduleData = createEmptySchedule();
      history = [];
    }
  }

  function openSchedulePage() {
    saveAllAndSync();
    const payload = encodeSyncPayload(scheduleData);
    const url = `presentation-schedule.html#drawSync=${payload}`;
    window.location.href = url;
  }

  // ============================================================================
  // Slot Logic & Special Tags
  // ============================================================================
  function getEmptySlots() {
    const list = [];
    DAYS.forEach((day) => {
      scheduleData[day.id].forEach((slot, idx) => {
        if (!slot.presenter.trim()) {
          list.push({ dayId: day.id, slotIdx: idx });
        }
      });
    });
    return list;
  }

  function getAssignedIdSet() {
    return new Set(history.map((h) => h.student.id));
  }

  function getRemainingStudents() {
    const assigned = getAssignedIdSet();
    return roster.filter((s) => !assigned.has(s.id));
  }

  function isDrawFinished() {
    return getRemainingStudents().length === 0 || getEmptySlots().length === 0;
  }

  function getSpecialTag(dayId, slotIdx, remainingCount) {
    if (remainingCount === 1) return "👑 최후의 1인";
    if (dayId === "day1" && slotIdx === 0) return "🔥 1일차 오프닝 발표자";
    if (dayId === "day1" && slotIdx === SLOTS_PER_DAY - 1) return "⚡ 1일차 마지막 슬롯";
    if (dayId === "day2" && slotIdx === 0) return "🌟 2일차 첫 발표자";
    if (dayId === "day2" && slotIdx === SLOTS_PER_DAY - 1) return "🎬 전체 피날레 발표자";
    return "";
  }

  function getPreviewTargetSlot() {
    if (activeSlot) return activeSlot;
    if (pinnedSlot && !scheduleData[pinnedSlot.dayId][pinnedSlot.slotIdx].presenter.trim()) {
      return pinnedSlot;
    }
    const empty = getEmptySlots();
    if (empty.length === 0) return null;
    if (orderMode === "sequential") return empty[0];
    return null; // Mystery slot will be revealed on draw!
  }

  // ============================================================================
  // UI Rendering
  // ============================================================================
  function updateTargetBanner(slot, opts = {}) {
    const remaining = getRemainingStudents().length;
    targetSlotCard.classList.toggle("scrambling", Boolean(opts.scrambling));

    if (isDrawFinished() && !slot) {
      targetSlotCard.classList.remove("day1");
      targetSlotCard.classList.add("day2");
      targetDayBadge.textContent = "COMPLETE · 36/36";
      targetSpecialTag.classList.add("hidden");
      targetSlotMain.textContent = "모든 발표 슬롯 배정 완료!";
      targetSlotSub.textContent = "발표 시간표에서 전체 결과를 확인하세요";
      if (engine) engine.setThemeDay("day2");
      return;
    }

    if (!slot) {
      targetSlotCard.classList.remove("day2");
      targetSlotCard.classList.add("day1");
      targetDayBadge.textContent = "MYSTERY SLOT · 랜덤 슬롯";
      targetSpecialTag.classList.add("hidden");
      targetSlotMain.textContent = "어느 날짜 · 몇 번 슬롯이 나올까?";
      targetSlotSub.textContent = "추첨 시작 시 빈 슬롯이 랜덤 공개된 후 3D 구슬이 낙하합니다";
      return;
    }

    const dayMeta = DAYS.find((d) => d.id === slot.dayId);
    const localNum = String(slot.slotIdx + 1).padStart(2, "0");
    const globalNum = String(dayMeta.globalOffset + slot.slotIdx + 1).padStart(2, "0");
    const timeRange = getSlotTimeRange(slot.slotIdx);
    const special = getSpecialTag(slot.dayId, slot.slotIdx, remaining);

    targetSlotCard.classList.toggle("day1", slot.dayId === "day1");
    targetSlotCard.classList.toggle("day2", slot.dayId === "day2");
    targetDayBadge.textContent = `${dayMeta.tag} · ${dayMeta.shortDate}`;
    targetSlotMain.textContent = `#${globalNum} (${localNum}번) · ${timeRange}`;

    if (special) {
      targetSpecialTag.textContent = special;
      targetSpecialTag.classList.remove("hidden");
    } else {
      targetSpecialTag.classList.add("hidden");
    }

    if (opts.scrambling) {
      targetSlotSub.textContent = "대상 발표 슬롯을 추첨하고 있습니다...";
    } else if (opts.dropping) {
      targetSlotSub.textContent = slot.dayId === "day1"
        ? "긴장 고조! 가장 먼저 포털을 통과한 구슬이 12월 7일 슬롯에 배정됩니다"
        : "2일차 슬롯 경쟁! 포털을 가장 먼저 통과하는 주인공은?";
    } else if (pinnedSlot && pinnedSlot.dayId === slot.dayId && pinnedSlot.slotIdx === slot.slotIdx) {
      targetSlotSub.textContent = "직접 지정된 슬롯입니다 · Space를 눌러 추첨을 시작하세요";
    } else {
      targetSlotSub.textContent = "Space 또는 추첨 시작 버튼을 눌러 3D 마블을 낙하시키세요";
    }

    if (engine) engine.setThemeDay(slot.dayId);
  }

  function renderSideBoard() {
    const d1Assigned = scheduleData.day1.filter((s) => s.presenter.trim()).length;
    const d2Assigned = scheduleData.day2.filter((s) => s.presenter.trim()).length;
    const totalAssigned = d1Assigned + d2Assigned;
    const remaining = getRemainingStudents().length;

    remainingCountEl.textContent = String(remaining);
    assignedCountEl.textContent = String(totalAssigned);
    countDay1El.textContent = `${d1Assigned}/${SLOTS_PER_DAY}`;
    countDay2El.textContent = `${d2Assigned}/${SLOTS_PER_DAY}`;
    rosterBtn.textContent = `👥 명단 (${roster.length}명)`;
    undoBtn.disabled = history.length === 0 || isScrambling || (engine && (engine.state === "DROPPING" || engine.state === "BULLET_TIME"));

    slotsScroll.innerHTML = "";
    const target = activeSlot || pinnedSlot;

    DAYS.forEach((day) => {
      if (sideFilter !== "all" && sideFilter !== day.id) return;

      const divider = document.createElement("div");
      divider.className = `day-divider ${day.id}`;
      const filledCount = scheduleData[day.id].filter((s) => s.presenter.trim()).length;
      divider.innerHTML = `<span>${day.tag} · ${day.shortDate}</span><span>${filledCount}/${SLOTS_PER_DAY}</span>`;
      slotsScroll.appendChild(divider);

      scheduleData[day.id].forEach((slot, idx) => {
        const key = `${day.id}-${idx}`;
        const row = document.createElement("div");
        const isFilled = Boolean(slot.presenter.trim());
        const isTarget = target && target.dayId === day.id && target.slotIdx === idx;
        row.className = `slot-row ${day.id}${isFilled ? " is-filled" : ""}${isTarget ? " is-target" : ""}${lastFilledKey === key ? " just-filled" : ""}`;
        row.dataset.slotKey = key;

        const globalNum = String(day.globalOffset + idx + 1).padStart(2, "0");
        row.innerHTML = `
          <span class="slot-num-badge">#${globalNum}</span>
          <span class="slot-time">${getSlotStartTime(idx)}</span>
          <span class="slot-assignee${isFilled ? "" : " empty"}">${isFilled ? escapeHtml(slot.presenter) : "빈 슬롯 (클릭 지정)"}</span>
        `;

        row.addEventListener("click", () => {
          if (isFilled) return;
          if (isScrambling || (engine && (engine.state === "DROPPING" || engine.state === "BULLET_TIME" || engine.state === "WINNER_SHOWCASE"))) {
            return;
          }
          if (pinnedSlot && pinnedSlot.dayId === day.id && pinnedSlot.slotIdx === idx) {
            pinnedSlot = null;
          } else {
            pinnedSlot = { dayId: day.id, slotIdx: idx };
          }
          updateTargetBanner(getPreviewTargetSlot());
          renderSideBoard();
        });

        slotsScroll.appendChild(row);
      });
    });

    if (lastFilledKey) {
      const targetRow = slotsScroll.querySelector(`[data-slot-key="${lastFilledKey}"]`);
      if (targetRow) {
        targetRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateControlsState() {
    const finished = isDrawFinished();
    const state = engine ? engine.state : "IDLE";
    const busyDrop = state === "DROPPING" || state === "BULLET_TIME";
    const busyAny = isScrambling || busyDrop || state === "UPDRAFT";

    stageWrap.classList.toggle("bullet-active", state === "BULLET_TIME");

    if (state === "BULLET_TIME") stageStateLabel.textContent = "⚡ SLOW-MO";
    else if (state === "DROPPING") stageStateLabel.textContent = "낙하 경쟁중";
    else if (state === "WINNER_SHOWCASE") stageStateLabel.textContent = "슬롯 확정!";
    else if (state === "UPDRAFT") stageStateLabel.textContent = "구슬 상승중";
    else if (isScrambling) stageStateLabel.textContent = "슬롯 추첨중";
    else stageStateLabel.textContent = finished ? "추첨 완료" : "대기중";

    instantFinishBtn.style.display = busyDrop ? "inline-flex" : "none";

    if (finished && state !== "WINNER_SHOWCASE") {
      drawBtn.textContent = "📋 발표 시간표에서 결과 보기";
      drawBtn.disabled = false;
    } else if (state === "WINNER_SHOWCASE") {
      drawBtn.textContent = "다음 라운드 준비 (Space)";
      drawBtn.disabled = false;
    } else if (busyDrop) {
      drawBtn.textContent = "구슬 낙하 진행 중...";
      drawBtn.disabled = true;
    } else if (isScrambling) {
      drawBtn.textContent = "슬롯 공개 중...";
      drawBtn.disabled = true;
    } else if (state === "UPDRAFT") {
      drawBtn.textContent = "구슬 탱크 복귀 중...";
      drawBtn.disabled = true;
    } else {
      const nextNum = history.length + 1;
      drawBtn.textContent = `🎯 ${nextNum}번째 발표자 추첨 (Space)`;
      drawBtn.disabled = false;
    }

    autoRunBtn.textContent = `연속 진행: ${autoRun ? "ON" : "OFF"}`;
    autoRunBtn.classList.toggle("btn-active", autoRun);
    undoBtn.disabled = history.length === 0 || busyAny;
  }

  // ============================================================================
  // Round Choreography (Slot Reveal -> 3D Marble Drop -> Winner -> Updraft)
  // ============================================================================
  function clearAutoTimer() {
    if (autoTimerId) {
      clearTimeout(autoTimerId);
      autoTimerId = null;
    }
  }

  async function beginDrawRound() {
    clearAutoTimer();
    if (isScrambling) return;

    if (engine.state === "WINNER_SHOWCASE") {
      proceedToNextRound(true);
      return;
    }

    if (engine.state !== "IDLE") return;

    if (isDrawFinished()) {
      openSchedulePage();
      return;
    }

    const emptySlots = getEmptySlots();
    if (emptySlots.length === 0) return;

    audio.ensureContext();
    hideWinnerOverlay();

    // Decide which slot this round is competing for
    let chosenSlot = null;
    if (pinnedSlot && !scheduleData[pinnedSlot.dayId][pinnedSlot.slotIdx].presenter.trim()) {
      chosenSlot = { ...pinnedSlot };
      pinnedSlot = null;
    } else if (orderMode === "sequential") {
      chosenSlot = emptySlots[0];
    } else {
      // Mystery slot scramble!
      isScrambling = true;
      updateControlsState();

      const steps = speedMode === "turbo" ? 5 : (speedMode === "dramatic" ? 14 : 10);
      const stepMs = speedMode === "turbo" ? 45 : 70;
      const finalSlot = emptySlots[Math.floor(secureRandom() * emptySlots.length)];

      for (let i = 0; i < steps; i++) {
        const preview = emptySlots[Math.floor(secureRandom() * emptySlots.length)];
        updateTargetBanner(preview, { scrambling: true });
        audio.playSlotTick(i);
        await new Promise((r) => setTimeout(r, stepMs + i * 6));
      }

      isScrambling = false;
      chosenSlot = finalSlot;
    }

    activeSlot = chosenSlot;
    const isDay1 = activeSlot.dayId === "day1";
    const remaining = getRemainingStudents().length;
    const isSpecial = Boolean(getSpecialTag(activeSlot.dayId, activeSlot.slotIdx, remaining));
    audio.playSlotLock(isDay1, isSpecial);

    updateTargetBanner(activeSlot, { dropping: true });
    renderSideBoard();
    updateControlsState();

    // Brief dramatic beat after locking the slot, then open the 3D trapdoor!
    const beatMs = speedMode === "turbo" ? 110 : 340;
    await new Promise((r) => setTimeout(r, beatMs));

    if (!activeSlot) return; // cancelled/reset during beat
    engine.startRound();
    updateControlsState();
  }

  function handleWinner(student, marbleCssColor) {
    if (!activeSlot) return;

    const { dayId, slotIdx } = activeSlot;
    const dayMeta = DAYS.find((d) => d.id === dayId);
    const localNum = String(slotIdx + 1).padStart(2, "0");
    const globalNum = String(dayMeta.globalOffset + slotIdx + 1).padStart(2, "0");
    const timeRange = getSlotTimeRange(slotIdx);

    // Record into scheduleData & sync immediately!
    scheduleData[dayId][slotIdx].presenter = `${student.id} ${student.name}`;
    if (student.topic) {
      scheduleData[dayId][slotIdx].topic = student.topic;
    }
    scheduleData[dayId][slotIdx].status = "wait";

    history.push({ dayId, slotIdx, student: { ...student }, color: marbleCssColor });
    lastFilledKey = `${dayId}-${slotIdx}`;
    saveAllAndSync({ dayId, slotIdx });

    const remainingAfter = getRemainingStudents().length;
    const allDone = isDrawFinished();
    const isSpecial = Boolean(getSpecialTag(dayId, slotIdx, remainingAfter + 1));

    if (allDone) {
      audio.playFinale();
    } else {
      audio.playWinner(dayId === "day1", isSpecial);
    }

    // Show Winner Reveal Broadcast Banner
    winnerOverlay.classList.toggle("day1", dayId === "day1");
    winnerOverlay.classList.toggle("day2", dayId === "day2");
    winnerSlotPill.textContent = `${dayMeta.tag} · ${dayMeta.shortDate} · #${globalNum} (${localNum}번 · ${timeRange})`;
    winnerOrbBadge.style.background = marbleCssColor;
    winnerOrbBadge.textContent = student.name.slice(0, 1);
    winnerNameEl.textContent = student.name;
    winnerIdEl.textContent = student.topic
      ? `${student.id} · ${student.topic}`
      : `${student.id} · 발표 슬롯 확정 (${history.length}/${roster.length})`;

    if (allDone) {
      nextRoundBtn.style.display = "none";
      winnerOpenScheduleBtn.style.display = "inline-flex";
    } else {
      nextRoundBtn.style.display = "inline-flex";
      nextRoundBtn.textContent = `다음 ${history.length + 1}번째 추첨 준비 (Space)`;
      winnerOpenScheduleBtn.style.display = "none";
    }

    winnerOverlay.classList.add("open");
    renderSideBoard();
    updateControlsState();

    // Auto-run handling or Finale modal
    if (allDone) {
      autoRun = false;
      updateControlsState();
      autoTimerId = setTimeout(() => {
        showFinaleModal();
      }, speedMode === "turbo" ? 700 : 1500);
    } else if (autoRun) {
      const pauseMs = speedMode === "turbo" ? 550 : (speedMode === "dramatic" ? 2400 : 1650);
      autoTimerId = setTimeout(() => {
        if (autoRun && engine.state === "WINNER_SHOWCASE") {
          proceedToNextRound(true);
        }
      }, pauseMs);
    }
  }

  function hideWinnerOverlay() {
    winnerOverlay.classList.remove("open");
  }

  function proceedToNextRound(autoLaunchAfterUpdraft = false) {
    clearAutoTimer();
    hideWinnerOverlay();
    activeSlot = null;

    if (isDrawFinished()) {
      updateTargetBanner(null);
      renderSideBoard();
      updateControlsState();
      showFinaleModal();
      return;
    }

    engine.resetForNextRound();
    updateTargetBanner(getPreviewTargetSlot());
    renderSideBoard();
    updateControlsState();

    if (autoLaunchAfterUpdraft) {
      autoTimerId = setTimeout(() => {
        if (engine.state === "IDLE" && !isDrawFinished()) {
          beginDrawRound();
        }
      }, 780);
    }
  }

  function undoLastDraw(relaunchSameSlot = false) {
    clearAutoTimer();
    if (history.length === 0) return;
    if (isScrambling || engine.state === "DROPPING" || engine.state === "BULLET_TIME") return;

    const last = history.pop();
    scheduleData[last.dayId][last.slotIdx].presenter = "";
    scheduleData[last.dayId][last.slotIdx].topic = "";
    scheduleData[last.dayId][last.slotIdx].status = "wait";

    hideWinnerOverlay();
    closeFinaleModal();
    activeSlot = null;
    lastFilledKey = null;

    if (relaunchSameSlot) {
      pinnedSlot = { dayId: last.dayId, slotIdx: last.slotIdx };
    }

    engine.restoreStudent(last.student);
    saveAllAndSync({ dayId: last.dayId, slotIdx: last.slotIdx });
    updateTargetBanner(getPreviewTargetSlot());
    renderSideBoard();
    updateControlsState();

    if (relaunchSameSlot) {
      setTimeout(() => beginDrawRound(), 180);
    }
  }

  function resetAllDraw(newRoster = null) {
    clearAutoTimer();
    autoRun = false;
    isScrambling = false;
    activeSlot = null;
    pinnedSlot = null;
    lastFilledKey = null;
    history = [];
    scheduleData = createEmptySchedule();

    if (Array.isArray(newRoster) && newRoster.length > 0) {
      roster = newRoster;
    }

    hideWinnerOverlay();
    closeFinaleModal();
    engine.setStudents(roster);
    saveAllAndSync();
    updateTargetBanner(getPreviewTargetSlot());
    renderSideBoard();
    updateControlsState();
  }

  // ============================================================================
  // Modals (Roster & Finale)
  // ============================================================================
  function openRosterModal() {
    clearAutoTimer();
    autoRun = false;
    updateControlsState();
    rosterTextarea.value = studentsToText(roster);
    updateRosterCountPreview();
    rosterModal.classList.add("open");
    rosterModal.setAttribute("aria-hidden", "false");
    rosterTextarea.focus();
  }

  function closeRosterModal() {
    rosterModal.classList.remove("open");
    rosterModal.setAttribute("aria-hidden", "true");
  }

  function updateRosterCountPreview() {
    const parsed = parseStudentLines(rosterTextarea.value);
    rosterCountPill.textContent = `인식된 학생: ${parsed.length}명 (최대 36명)`;
  }

  function showFinaleModal() {
    const d1 = scheduleData.day1.filter((s) => s.presenter.trim()).length;
    const d2 = scheduleData.day2.filter((s) => s.presenter.trim()).length;
    finaleDay1Count.textContent = `${d1} / ${SLOTS_PER_DAY}명`;
    finaleDay2Count.textContent = `${d2} / ${SLOTS_PER_DAY}명`;
    finaleSub.textContent = `총 ${d1 + d2}명의 발표 슬롯이 모두 확정되어 presentation-schedule.html에 자동 반영되었습니다.`;
    finaleModal.classList.add("open");
    finaleModal.setAttribute("aria-hidden", "false");
  }

  function closeFinaleModal() {
    finaleModal.classList.remove("open");
    finaleModal.setAttribute("aria-hidden", "true");
  }

  // ============================================================================
  // Event Bindings & Bootstrap
  // ============================================================================
  function bindEvents() {
    drawBtn.addEventListener("click", () => {
      if (isDrawFinished() && engine.state !== "WINNER_SHOWCASE") {
        openSchedulePage();
      } else if (engine.state === "WINNER_SHOWCASE") {
        proceedToNextRound(false);
      } else {
        beginDrawRound();
      }
    });

    instantFinishBtn.addEventListener("click", () => {
      engine.forceFinishCurrentRound();
    });

    nextRoundBtn.addEventListener("click", () => {
      proceedToNextRound(false);
    });

    redrawSlotBtn.addEventListener("click", () => {
      undoLastDraw(true);
    });

    winnerOpenScheduleBtn.addEventListener("click", openSchedulePage);
    document.getElementById("openScheduleTopBtn").addEventListener("click", openSchedulePage);
    document.getElementById("openScheduleBottomBtn").addEventListener("click", openSchedulePage);
    document.getElementById("finaleOpenScheduleBtn").addEventListener("click", openSchedulePage);

    autoRunBtn.addEventListener("click", () => {
      autoRun = !autoRun;
      updateControlsState();
      if (autoRun) {
        if (engine.state === "IDLE" && !isDrawFinished()) {
          beginDrawRound();
        } else if (engine.state === "WINNER_SHOWCASE" && !isDrawFinished()) {
          proceedToNextRound(true);
        }
      } else {
        clearAutoTimer();
      }
    });

    // Order Mode segment buttons
    document.querySelectorAll("#orderModeGroup .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        orderMode = btn.dataset.order;
        document.querySelectorAll("#orderModeGroup .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        saveAllAndSync();
        if (engine.state === "IDLE") {
          updateTargetBanner(getPreviewTargetSlot());
        }
      });
    });

    // Speed Mode segment buttons
    document.querySelectorAll("#speedModeGroup .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        speedMode = btn.dataset.speed;
        document.querySelectorAll("#speedModeGroup .seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
        engine.setSpeedMode(speedMode);
        saveAllAndSync();
      });
    });

    soundBtn.addEventListener("click", () => {
      const next = !audio.enabled;
      audio.setEnabled(next);
      soundBtn.textContent = next ? "🔊 사운드 ON" : "🔇 음소거";
    });

    undoBtn.addEventListener("click", () => undoLastDraw(false));

    resetAllBtn.addEventListener("click", () => {
      if (history.length > 0 && !confirm("현재까지 추첨된 모든 슬롯을 초기화하고 처음부터 다시 시작할까요?")) {
        return;
      }
      resetAllDraw();
    });

    // Side panel filter tabs
    document.querySelectorAll(".side-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        sideFilter = btn.dataset.filter;
        document.querySelectorAll(".side-tab").forEach((b) => b.classList.toggle("active", b === btn));
        renderSideBoard();
      });
    });

    document.getElementById("chipDay1").addEventListener("click", () => {
      sideFilter = sideFilter === "day1" ? "all" : "day1";
      document.querySelectorAll(".side-tab").forEach((b) => b.classList.toggle("active", b.dataset.filter === sideFilter));
      renderSideBoard();
    });

    document.getElementById("chipDay2").addEventListener("click", () => {
      sideFilter = sideFilter === "day2" ? "all" : "day2";
      document.querySelectorAll(".side-tab").forEach((b) => b.classList.toggle("active", b.dataset.filter === sideFilter));
      renderSideBoard();
    });

    // Roster modal events
    rosterBtn.addEventListener("click", openRosterModal);
    document.getElementById("closeRosterBtn").addEventListener("click", closeRosterModal);
    document.getElementById("cancelRosterBtn").addEventListener("click", closeRosterModal);
    rosterModal.addEventListener("click", (e) => {
      if (e.target === rosterModal) closeRosterModal();
    });

    rosterTextarea.addEventListener("input", updateRosterCountPreview);

    loadClassRosterBtn.addEventListener("click", () => {
      rosterTextarea.value = studentsToText(classRoster);
      updateRosterCountPreview();
    });

    document.getElementById("loadSampleBtn").addEventListener("click", () => {
      rosterTextarea.value = studentsToText(DEFAULT_TEST_STUDENTS);
      updateRosterCountPreview();
    });

    csvFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        rosterTextarea.value = String(reader.result || "").replace(/^\uFEFF/, "");
        updateRosterCountPreview();
      };
      reader.readAsText(file, "UTF-8");
      csvFileInput.value = "";
    });

    document.getElementById("applyRosterBtn").addEventListener("click", () => {
      const parsed = parseStudentLines(rosterTextarea.value);
      if (parsed.length === 0) {
        alert("최소 1명 이상의 학생을 입력해 주세요.");
        return;
      }
      closeRosterModal();
      resetAllDraw(parsed);
    });

    // Finale modal events
    document.getElementById("finaleCloseBtn").addEventListener("click", closeFinaleModal);
    document.getElementById("finaleResetBtn").addEventListener("click", () => {
      resetAllDraw();
    });
    finaleModal.addEventListener("click", (e) => {
      if (e.target === finaleModal) closeFinaleModal();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (rosterModal.classList.contains("open")) {
        if (e.key === "Escape") closeRosterModal();
        return;
      }
      if (finaleModal.classList.contains("open")) {
        if (e.key === "Escape") closeFinaleModal();
        return;
      }
      if (e.code === "Space" && document.activeElement?.tagName !== "TEXTAREA" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        if (engine.state === "IDLE") {
          beginDrawRound();
        } else if (engine.state === "WINNER_SHOWCASE") {
          proceedToNextRound(false);
        }
      }
    });
  }

  async function init() {
    classRoster = await loadClassRoster();
    loadClassRosterBtn.hidden = classRoster.length === 0;
    loadSavedSession();

    // Sync active buttons to restored settings
    document.querySelectorAll("#orderModeGroup .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.order === orderMode);
    });
    document.querySelectorAll("#speedModeGroup .seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.speed === speedMode);
    });

    engine = new window.MarbleArenaEngine(webglCanvas, overlayCanvas, audio, {
      onWinner: handleWinner,
      onStateChange: () => {
        updateControlsState();
      },
      onContenders: (top3) => {
        contenderList.innerHTML = top3
          .map(
            (c, i) => `
              <div class="contender-row">
                <span class="contender-dot" style="background:${c.color};color:${c.color}"></span>
                <span class="contender-name">${i === 0 ? "👑 " : ""}${escapeHtml(c.student.name)} <span style="color:#64748b;font-weight:500;">${escapeHtml(String(c.student.id).slice(-4))}</span></span>
                <span class="contender-pct">${c.progress}%</span>
              </div>
            `
          )
          .join("");
      }
    });

    engine.setSpeedMode(speedMode);
    engine.setStudents(roster);
    if (history.length > 0) {
      engine.setAssignedIds(getAssignedIdSet());
    }

    bindEvents();
    saveAllAndSync();
    updateTargetBanner(getPreviewTargetSlot());
    renderSideBoard();
    updateControlsState();
  }

  init();
})();
