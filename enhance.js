(() => {
  const defaults = [
    "الحاكم الأعلى لإقليم نيفوريا. يمتلك السلطة العليا، ويحفظ عرش المملكة، ويقود الإقليم نحو المجد.",
    "نائب الملك ليفاي: مسؤول عن متابعة شؤون المملكة، وحماية استقرارها، وتنفيذ توجيهات الملك.",
    "نائب الملك مايكي: يشارك في إدارة الإقليم، ويتولى المهام الملكية التي يكلفه بها الملك.",
    "مستشار الملك هارتنت: مستشار حكيم يساعد الملك في دراسة القرارات وتقدير عواقبها.",
    "وزير الملك سونغ: يشرف على تنظيم شؤون الإقليم الإدارية ومتابعة تنفيذ الأوامر الملكية."
  ];

  const ranks = [
    "الملك",
    "نائب الملك",
    "نائب الملك",
    "مستشار الملك",
    "وزير الملك"
  ];

  const style = document.createElement("style");
  style.textContent = `
    .nv-modal {
      position:fixed; inset:0; z-index:99999;
      display:none; align-items:center; justify-content:center;
      padding:20px; background:#020814eF;
      backdrop-filter:blur(12px);
    }
    .nv-modal.show { display:flex; animation:nvFade .25s ease; }
    .nv-panel {
      width:min(500px,100%); padding:30px 24px;
      text-align:center; color:#eaf8ff;
      background:linear-gradient(145deg,#142d45,#050d1b);
      border:1px solid #8bdfff;
      border-radius:22px;
      box-shadow:0 0 30px #54cfff55, inset 0 0 25px #54cfff12;
    }
    .nv-panel h2 { color:#b9edff; font-size:25px; }
    .nv-panel h3 { color:#7ec9ec; font-size:14px; }
    .nv-panel p { line-height:2.1; color:#dcecf7; }
    .nv-close {
      border:1px solid #8bdfff; background:#143b57;
      color:white; padding:11px 28px;
      border-radius:12px; cursor:pointer;
    }
    .nv-card-click { cursor:pointer; }
    .nv-card-click:hover {
      filter:drop-shadow(0 0 9px #78dfff);
    }
    .nv-card-click.nv-active {
      animation:nvPulse .8s ease;
    }
    .nv-editor {
      margin:25px auto; padding:20px;
      max-width:800px; border:1px solid #8bdfff66;
      border-radius:18px; background:#08192a; color:#eaf8ff;
    }
    .nv-editor textarea {
      display:block; box-sizing:border-box; width:100%;
      min-height:90px; margin:10px 0 20px;
      background:#10263b; color:white;
      border:1px solid #6bbbd588;
      border-radius:10px; padding:12px;
    }
    .nv-save {
      background:#164968; color:white;
      border:1px solid #8bdfff;
      padding:12px 22px; border-radius:12px;
    }
    @keyframes nvFade {
      from {opacity:0; transform:scale(.97)}
      to {opacity:1; transform:scale(1)}
    }
    @keyframes nvPulse {
      0% {filter:drop-shadow(0 0 0 #75dcff)}
      50% {filter:drop-shadow(0 0 20px #75dcff)}
      100% {filter:drop-shadow(0 0 5px #75dcff)}
    }
  `;
  document.head.appendChild(style);

  // نافذة معلومات الرتب
  const modal = document.createElement("div");
  modal.className = "nv-modal";
  modal.innerHTML = `
    <div class="nv-panel">
      <h2 id="nvTitle"></h2>
      <h3 id="nvRank"></h3>
      <p id="nvInfo"></p>
      <button class="nv-close">إغلاق</button>
    </div>
  `;
  document.body.appendChild(modal);

  function closeModal() {
    modal.classList.remove("show");
  }

  modal.querySelector(".nv-close").addEventListener("click", closeModal);
  modal.addEventListener("click", e => {
    if (e.target === modal) closeModal();
  });

  // صوت التوهج الجليدي
  let ctx;

  function glowSound() {
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();

      const now = ctx.currentTime;

      [880, 1320, 1760].forEach((frequency, i) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.025, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5 + i * 0.1);

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        oscillator.start(now);
        oscillator.stop(now + 0.7);
      });
    } catch (error) {
      console.log("Glow sound:", error);
    }
  }


  // ربط كل بطاقات الرتب، بما فيها الرتب الجديدة
  function openNevoriaRank(card) {
    const cards = [...document.querySelectorAll("#ranks .cards .card")];
    const i = cards.indexOf(card);
    if (i < 0) return;

    const name = card.querySelector("h3")?.textContent || "شخصية نيفوريا";
    const rank = card.querySelector(".rank")?.textContent || ranks[i] || "رتبة نيفوريا";
    const description = card.querySelector(".card-content p")?.textContent || "";

    document.getElementById("nvTitle").textContent = name;
    document.getElementById("nvRank").textContent = rank;
    document.getElementById("nvInfo").textContent =
      (window.NEVORIA_DATA?.["rank_info_" + i] ||
       localStorage.getItem("nevoria_rank_info_" + i)) ||
      card.dataset.nvInfo || defaults[i] || description ||
      "لا توجد معلومات إضافية بعد.";

    modal.classList.add("show");
    card.classList.remove("nv-active");
    void card.offsetWidth;
    card.classList.add("nv-active");
    glowSound();
  }

  document.addEventListener("click", event => {
    const card = event.target.closest?.("#ranks .cards .card");
    if (card) openNevoriaRank(card);
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const card = event.target.closest?.("#ranks .cards .card");
    if (card) {
      event.preventDefault();
      openNevoriaRank(card);
    }
  });

  // تشغيل الموسيقى المدمجة عند أول تفاعل
  const audio = document.getElementById("musicAudio");

  if (audio) {
    audio.src = new URL("soundtrack.mp3?v=audiofix20261128", document.baseURI).href;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.35;
    audio.muted = false;

    async function startMusic() {
      try {
        await audio.play();
        document.removeEventListener("pointerdown", startMusic);
        document.removeEventListener("keydown", startMusic);
        console.log("NEVORIA soundtrack started:", audio.currentSrc);
      } catch (error) {
        console.log("Music error:", error);
      }
    }

    document.addEventListener("pointerdown", startMusic);
    document.addEventListener("keydown", startMusic);
  }

  // محرر معلومات الرتب في لوحة الإدارة
  if (location.pathname.endsWith("/admin.html") ||
      location.pathname.endsWith("admin.html")) {

    const editor = document.createElement("section");
    editor.className = "nv-editor";
    editor.innerHTML = `
      <h2>❄ معلومات رتب نيفوريا</h2>
      <p>عدّل المعلومات التي تظهر عند الضغط على بطاقات الشخصيات.</p>
    `;

    defaults.forEach((value, i) => {
      const label = document.createElement("label");
      label.textContent = ranks[i];

      const area = document.createElement("textarea");
      area.id = "nvRankEdit" + i;
      area.value =
        localStorage.getItem("nevoria_rank_info_" + i) || value;

      editor.append(label, area);
    });

    const save = document.createElement("button");
    save.className = "nv-save";
    save.textContent = "حفظ معلومات الرتب";

    save.addEventListener("click", () => {
      defaults.forEach((_, i) => {
        localStorage.setItem(
          "nevoria_rank_info_" + i,
          document.getElementById("nvRankEdit" + i).value
        );
      });

      alert("❄ تم حفظ معلومات الرتب بنجاح");
    });

    editor.appendChild(save);
    document.body.appendChild(editor);
  }

  console.log("NEVORIA enhancements loaded");
})();
