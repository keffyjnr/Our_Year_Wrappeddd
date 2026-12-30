(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const scenes = ["welcome", "question", "wrapped", "memories", "rose-scene", "letter", "final"];
  const content = window.YEAR_WRAPPED_CONTENT || { memories: [], letter: "", signoff: "" };
  let currentMemory = 0;
  let timer = null;
  let paused = false;
  let noClicks = 0;

  function showScene(id) {
    scenes.forEach((sceneId) => {
      const scene = $(sceneId);
      const active = sceneId === id;
      scene.classList.toggle("scene-active", active);
      scene.setAttribute("aria-hidden", String(!active));
    });
    if (id === "rose-scene") startRose();
    if (id !== "memories") stopTimer();
  }

  function startMusic() {
    const audio = $("background-music");
    if (!content.music) {
      $("music-status").textContent = "♫ Add your soundtrack in js/content.js";
      return;
    }
    audio.src = content.music;
    audio.play().then(() => {
      $("music-status").textContent = "♫ Music playing";
    }).catch(() => {
      $("music-status").textContent = "♫ Tap to play music";
      $("music-status").style.cursor = "pointer";
      $("music-status").onclick = () => audio.play().catch(() => {});
    });
  }

  function startMemories() {
    currentMemory = 0;
    paused = false;
    $("pause-button").textContent = "Pause";
    showScene("memories");
    renderMemory();
  }

  function stopTimer() {
    if (timer) window.clearTimeout(timer);
    timer = null;
  }

  function renderMemory() {
    stopTimer();
    const items = content.memories || [];
    const item = items[currentMemory];
    if (!item) {
      showScene("rose-scene");
      return;
    }
    const heading = $("memory-heading");
    const frame = $("media-frame");
    const img = $("memory-image");
    const video = $("memory-video");
    const caption = $("media-caption");
    heading.textContent = item.text || "";
    heading.hidden = item.type !== "text";
    frame.hidden = item.type !== "image" && item.type !== "video";
    img.hidden = item.type !== "image";
    video.hidden = item.type !== "video";
    img.removeAttribute("src");
    video.pause();
    video.removeAttribute("src");
    video.load();
    caption.textContent = item.caption || "";
    if (item.type === "image") {
      img.src = item.src;
      img.onerror = () => { caption.textContent = "Add this photograph at " + item.src; };
    }
    if (item.type === "video") {
      video.src = item.src;
      video.onended = nextMemory;
      video.oncanplay = () => { if (!paused) video.play().catch(() => {}); };
    }
    $("progress-fill").style.width = ((currentMemory + 1) / Math.max(items.length, 1) * 100) + "%";
    if (!paused && item.type !== "video") timer = window.setTimeout(nextMemory, item.duration || (item.type === "text" ? 4200 : 5000));
  }

  function nextMemory() {
    if (currentMemory < (content.memories || []).length - 1) {
      currentMemory++;
      renderMemory();
    } else {
      showScene("rose-scene");
    }
  }

  function startRose() {
    const scene = $("rose-scene");
    scene.classList.remove("growing");
    void scene.offsetWidth;
    scene.classList.add("growing");
    $("letter-button").hidden = true;
    window.setTimeout(() => { $("letter-button").hidden = false; }, 5200);
  }

  $("start-button").addEventListener("click", () => { startMusic(); showScene("question"); });
  $("yes-button").addEventListener("click", () => showScene("wrapped"));
  $("no-button").addEventListener("click", () => {
    noClicks++;
    const scale = Math.min(1.9, 1 + noClicks * .16);
    const size = Math.max(.45, .9 - noClicks * .09);
    $("yes-button").style.setProperty("--yes-scale", scale);
    $("no-button").style.setProperty("--no-size", size + "rem");
    const messages = ["Are you sure? 🥺", "Please reconsider 😂", "That button is getting shy…", "The YES button has a point 👀", "Okay, I think we both know the answer."];
    $("question-reaction").textContent = messages[Math.min(noClicks - 1, messages.length - 1)];
    if (noClicks >= 5) $("no-button").disabled = true;
  });
  $("play-button").addEventListener("click", startMemories);
  $("skip-button").addEventListener("click", nextMemory);
  $("pause-button").addEventListener("click", () => {
    paused = !paused;
    $("pause-button").textContent = paused ? "Resume" : "Pause";
    if (paused) {
      stopTimer();
      $("memory-video").pause();
    } else {
      const item = (content.memories || [])[currentMemory];
      if (item && item.type === "video") $("memory-video").play().catch(() => {});
      else timer = window.setTimeout(nextMemory, 2500);
    }
  });
  $("letter-button").addEventListener("click", () => {
    $("letter-body").textContent = content.letter || "Your appreciation message will go here.";
    $("letter-signoff").textContent = content.signoff || "";
    showScene("letter");
  });
  $("finish-button").addEventListener("click", () => showScene("final"));
  $("replay-button").addEventListener("click", () => {
    noClicks = 0;
    $("no-button").disabled = false;
    $("yes-button").style.setProperty("--yes-scale", 1);
    $("no-button").style.setProperty("--no-size", ".9rem");
    $("question-reaction").textContent = "Think carefully… 😂";
    showScene("welcome");
  });
})();