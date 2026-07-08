/* ============================================================
   SolarSquare Support — demo assistant logic
   Pure client-side keyword matching against a fixed knowledge
   base. No backend, no network calls — safe for static hosting.
   ============================================================ */

(function () {
  "use strict";

  const chatWindow = document.getElementById("chat-window");
  const quickReplies = document.getElementById("quick-replies");
  const composer = document.getElementById("composer");
  const input = document.getElementById("composer-input");

  // ---------------------------------------------------------
  // Knowledge base: each topic has keywords to match against
  // the user's message, a short label for the quick-reply chip,
  // and a response (plain text, "\n- " renders as a bullet list).
  // ---------------------------------------------------------
  const KB = [
    {
      id: "installation",
      chip: "Installation timeline",
      keywords: ["install", "installation", "how long", "timeline", "process", "steps", "start"],
      response:
        "A typical rooftop install runs in four stages once you sign up:\n" +
        "- Site survey — a consultant checks your roof type, shading and ideal panel placement\n" +
        "- Design & approval — system size is finalised and paperwork for subsidy/net-metering is filed\n" +
        "- Installation — mounting, wiring and inverter setup, usually completed in 1–3 days\n" +
        "- Commissioning — DISCOM inspection and meter activation before the system goes live\n" +
        "End-to-end this usually takes 3–6 weeks, mostly waiting on approvals rather than the physical work."
    },
    {
      id: "inspection",
      chip: "Site inspection",
      keywords: ["inspection", "survey", "site visit", "roof check", "assessment"],
      response:
        "The site inspection looks at your roof material (RCC or metal sheet), available area, structural strength, shading through the day, and the best tilt and direction for panels. It's free and usually scheduled within a few days of your enquiry."
    },
    {
      id: "subsidy",
      chip: "Subsidy / PM Surya Ghar",
      keywords: ["subsidy", "surya ghar", "government scheme", "yojana", "central subsidy", "muft bijli"],
      response:
        "Residential rooftop systems up to 3kW can be eligible for the central government's PM Surya Ghar: Muft Bijli Yojana subsidy. The subsidy is usually credited after installation and DISCOM commissioning, directly to your bank account, not deducted upfront from the invoice. Eligibility and amount depend on system size and your state, so a consultant can confirm the exact figure for your home."
    },
    {
      id: "financing",
      chip: "EMI & financing",
      keywords: ["emi", "loan", "finance", "financing", "installment", "down payment", "bank"],
      response:
        "Solar systems can usually be financed through EMI schemes with partner banks/NBFCs, often with low or no down payment. Loan tenure and interest depend on the lender and your system size — a sales consultant can share a customised EMI plan alongside your quote."
    },
    {
      id: "cost",
      chip: "Cost & quote",
      keywords: ["cost", "price", "quote", "how much", "budget", "expensive", "quotation"],
      response:
        "Pricing depends on system size (kW), panel type, and roof condition. As a rough idea, larger systems bring the per-kW cost down. The most accurate number comes from a free site inspection and quote — I can note that you'd like a callback for pricing if that helps."
    },
    {
      id: "panel-type",
      chip: "Panel types",
      keywords: ["mono", "poly", "panel type", "monocrystalline", "polycrystalline", "which panel"],
      response:
        "Monocrystalline panels cost a bit more but generate more power per square foot and perform better in low light — a good fit for smaller roofs. Polycrystalline panels are more budget-friendly when roof space isn't a constraint. Most new residential installs default to mono panels for their efficiency."
    },
    {
      id: "system-type",
      chip: "On-grid vs hybrid",
      keywords: ["on-grid", "off-grid", "hybrid", "grid tied", "battery backup", "on grid"],
      response:
        "On-grid systems are the most common and cost-effective — they feed excess power back to the grid via net metering but don't work during a power cut. Hybrid systems add a battery for backup during outages. Off-grid systems run entirely on batteries with no grid connection, mainly used where grid access is unreliable or unavailable."
    },
    {
      id: "maintenance",
      chip: "Maintenance / AMC",
      keywords: ["maintenance", "amc", "annual maintenance", "service contract", "free service", "upkeep"],
      response:
        "Most residential installations include a multi-year annual maintenance contract at no extra cost, covering periodic panel cleaning and preventive checks on wiring and the inverter. If your AMC has expired, a paid renewal plan is usually available — I can flag this for the service team to confirm your coverage dates."
    },
    {
      id: "cleaning",
      chip: "Panel cleaning",
      keywords: ["clean", "dust", "dirty panel", "cleaning schedule", "grime"],
      response:
        "Panels are typically cleaned quarterly under the maintenance plan, but dusty seasons or nearby construction can reduce output faster — a visible drop in daily generation is usually the first sign they need a wash. Avoid harsh chemicals or abrasive scrubbing; a soft cloth and water is enough."
    },
    {
      id: "inverter",
      chip: "Inverter fault",
      keywords: ["inverter", "red light", "blinking", "fault", "error code", "not generating", "no power", "tripped", "shows red"],
      response:
        "A red or blinking light on the inverter usually points to one of a few things:\n" +
        "- A grid-side fault (check if your area is having a power cut)\n" +
        "- A tripped MCB/isolator switch near the inverter\n" +
        "- An internal fault code — note the code shown on the inverter display\n" +
        "Try switching the inverter off and on once. If the light stays red, this needs a technician visit — I can log this as a service request with priority since it affects power generation."
    },
    {
      id: "net-metering",
      chip: "Net metering & billing",
      keywords: ["net metering", "bill", "discom", "electricity bill", "meter", "units", "export", "bidirectional"],
      response:
        "Net metering lets your DISCOM track power you export to the grid against what you draw, so your bill reflects the difference. If your bill doesn't show any credit despite the system running, it's often because the bidirectional meter hasn't been installed or activated yet by the DISCOM — this step can take a few weeks after commissioning and is worth following up on directly with them alongside our support team."
    },
    {
      id: "warranty",
      chip: "Warranty",
      keywords: ["warranty", "guarantee", "replace", "defect", "broken panel", "cracked"],
      response:
        "Panels typically carry a long-term performance warranty (commonly 25 years) guaranteeing a minimum output level over time, while manufacturing defects are usually covered separately for a shorter period. Inverters generally carry their own separate warranty, often 5–10 years depending on the brand. For a specific claim, share your system's installation date and the issue you're seeing, and I can flag it for the warranty team."
    },
    {
      id: "relocation",
      chip: "Relocating the system",
      keywords: ["relocate", "move house", "shifting", "dismantle", "reinstall", "shift home"],
      response:
        "Relocating a solar system involves a dismantling charge at the old site and a reinstallation charge at the new one, since panels, mounting structure and wiring need to be safely removed and refitted. Costs vary by system size — worth requesting a specific estimate before you commit to a moving date, since DISCOM paperwork also needs to be redone at the new address."
    },
    {
      id: "wind-safety",
      chip: "Structural safety",
      keywords: ["wind", "storm", "structure", "mounting", "safety", "cyclone", "heavy rain"],
      response:
        "Residential mounting structures are generally engineered to withstand high wind speeds (well above typical storm conditions in most regions). If you've just been through a major storm, a quick visual check for loose bolts or shifted panels is a good idea, and a technician visit can confirm everything is still securely fastened."
    },
    {
      id: "escalation",
      chip: "Talk to a human",
      keywords: ["complaint", "escalate", "no response", "help", "agent", "call", "phone number", "speak to someone", "human", "manager", "frustrated"],
      response:
        "I'm sorry you're stuck on this — that's frustrating, especially with something as important as your power supply. For anything that needs a real person: raise a ticket through the SolarSquare app or website, or call the support line listed on your invoice/AMC card. If you'd like, tell me a bit about the issue and I'll summarise it so it's ready to hand off to a live agent."
    },
    {
      id: "savings",
      chip: "Savings estimate",
      keywords: ["save", "savings", "reduce bill", "payback", "roi", "return on investment", "break even"],
      response:
        "Savings depend on your current monthly bill and system size, but many rooftop customers see a large cut in their electricity bill once the system is fully commissioned, with the system typically paying for itself over several years and continuing to generate for two decades or more after that. A consultant can run exact numbers based on your last few electricity bills."
    },
    {
      id: "roof-suitability",
      chip: "Is my roof suitable?",
      keywords: ["roof type", "rcc", "metal sheet", "tin roof", "suitable", "tilt", "shade", "shading"],
      response:
        "Both RCC and metal sheet roofs can work — the mounting structure differs slightly between the two. What matters most is unobstructed sunlight roughly between 9am and 4pm, minimal shading from trees or neighbouring buildings, and enough clear area for the panel layout. A site visit is the fastest way to confirm."
    },
    {
      id: "monitoring",
      chip: "Monitoring app",
      keywords: ["app", "monitor", "track", "performance", "generation data", "dashboard", "real time"],
      response:
        "Most inverters connect to a monitoring app showing daily/monthly generation, so you can track performance and spot a drop early. If your app shows no data, check the inverter's Wi-Fi/network connection first — that's the most common cause, rather than an actual generation issue."
    }
  ];

  const FALLBACK_RESPONSE =
    "I don't have a ready answer for that one in this demo. Try rephrasing, or tap a topic below — " +
    "installation, subsidy, billing, inverter issues and maintenance are the ones I know best. " +
    "For anything urgent, the \"Talk to a human\" option connects you to real support.";

  const WELCOME =
    "Hi, I'm the SolarSquare support assistant. What's going on with your solar system today?";

  // ---------------------------------------------------------
  // Matching: score each KB entry by keyword hits, return best
  // ---------------------------------------------------------
  function findAnswer(userText) {
    const text = userText.toLowerCase();
    let best = null;
    let bestScore = 0;

    for (const topic of KB) {
      let score = 0;
      for (const kw of topic.keywords) {
        if (text.includes(kw)) score += kw.split(" ").length; // reward multi-word matches
      }
      if (score > bestScore) {
        bestScore = score;
        best = topic;
      }
    }
    return best ? best.response : FALLBACK_RESPONSE;
  }

  // ---------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------
  function scrollToBottom() {
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function formatResponse(text) {
    // turn "\n- " bullet lines into a <ul>, keep the rest as paragraphs
    const lines = text.split("\n");
    let html = "";
    let inList = false;
    for (const line of lines) {
      if (line.startsWith("- ")) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += `<li>${escapeHtml(line.slice(2))}</li>`;
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        if (line.trim()) html += `<p style="margin:0 0 6px">${escapeHtml(line)}</p>`;
      }
    }
    if (inList) html += "</ul>";
    return html;
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function addMessage(sender, html) {
    const row = document.createElement("div");
    row.className = `msg-row ${sender}`;

    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.textContent = sender === "user" ? "YOU" : "SS";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = html;

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatWindow.appendChild(row);
    scrollToBottom();
    return row;
  }

  function showTyping() {
    const row = document.createElement("div");
    row.className = "msg-row bot";
    row.id = "typing-row";

    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.textContent = "SS";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

    row.appendChild(avatar);
    row.appendChild(bubble);
    chatWindow.appendChild(row);
    scrollToBottom();
  }

  function hideTyping() {
    const row = document.getElementById("typing-row");
    if (row) row.remove();
  }

  function botReplyTo(userText) {
    showTyping();
    const delay = 550 + Math.random() * 450;
    setTimeout(() => {
      hideTyping();
      const answer = findAnswer(userText);
      addMessage("bot", formatResponse(answer));
    }, delay);
  }

  function handleUserText(text) {
    const clean = text.trim();
    if (!clean) return;
    addMessage("user", escapeHtml(clean));
    input.value = "";
    botReplyTo(clean);
  }

  // ---------------------------------------------------------
  // Quick reply chips
  // ---------------------------------------------------------
  function renderChips() {
    quickReplies.innerHTML = "";
    KB.forEach((topic) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = topic.chip;
      chip.addEventListener("click", () => handleUserText(topic.chip));
      quickReplies.appendChild(chip);
    });
  }

  // ---------------------------------------------------------
  // Init
  // ---------------------------------------------------------
  composer.addEventListener("submit", (e) => {
    e.preventDefault();
    handleUserText(input.value);
  });

  renderChips();
  addMessage("bot", `<p style="margin:0">${escapeHtml(WELCOME)}</p>`);

  // gentle "sunrise" animation for the header icon, skipped if reduced motion
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) {
    const dot = document.getElementById("sun-dot");
    const path = document.getElementById("sun-arc-path");
    if (dot && path && path.getTotalLength) {
      const len = path.getTotalLength();
      let t = 0;
      const duration = 1400;
      const start = performance.now();
      function step(now) {
        t = Math.min(1, (now - start) / duration);
        const point = path.getPointAtLength(t * len);
        dot.setAttribute("cx", point.x);
        dot.setAttribute("cy", point.y);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  }
})();
