// The full list of effects. An entry becomes a working switch once its stage is built.
const STAGES = {
  "Stage 1: Person": ["Detailed body", "Cloth simulation"],
  "Stage 2: Street": ["Parallax cobblestones", "Varied buildings", "Rooms behind windows"],
  "Stage 3: Light": ["Night lighting", "Cafe lights", "String bulbs"],
  "Stage 4: Rain": ["Rain", "Glass umbrella", "Umbrella droplets", "Wet surfaces", "Rain ripples", "Puddle and sea reflections"],
  "Stage 5: Film look": ["Sea fog", "Depth of field", "Motion blur", "Halation", "AgX tone mapping"],
};

// effects: { "Name": (on) => void }
export function createPanel(effects) {
  const root = document.getElementById("switches");
  for (const [stage, names] of Object.entries(STAGES)) {
    const title = document.createElement("h2");
    title.textContent = stage;
    root.append(title);
    for (const name of names) {
      const label = document.createElement("label");
      const input = Object.assign(document.createElement("input"), { type: "checkbox" });
      const apply = effects[name];
      input.disabled = !apply;
      input.checked = Boolean(apply);
      label.classList.toggle("later", !apply);
      if (apply) input.addEventListener("change", () => apply(input.checked));
      label.append(input, ` ${name}`);
      root.append(label);
    }
  }
}

export function createFpsCounter() {
  const readout = document.getElementById("fps");
  let frames = 0, since = performance.now();
  return () => {
    frames++;
    const now = performance.now();
    if (now - since < 500) return;
    readout.textContent = `${Math.round((frames * 1000) / (now - since))} FPS at 1080 x 1920`;
    frames = 0;
    since = now;
  };
}
