/* Efek suara prosedural dan ambience ringan tanpa berkas audio eksternal. */
(function () {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const button = document.getElementById("soundBtn");
  let context;
  let master;
  let ambientSource;
  let enabled = false;
  let ambientTimer;

  function ensureContext() {
    if (!AudioContext) return null;
    if (context) return context;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.0001;
    master.connect(context.destination);
    return context;
  }

  function noiseBuffer(seconds) {
    const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function startAmbient() {
    if (!context || ambientSource) return;
    const source = context.createBufferSource();
    source.buffer = noiseBuffer(3);
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    const volume = context.createGain();
    volume.gain.value = 0.19;
    const swell = context.createOscillator();
    const swellGain = context.createGain();
    swell.frequency.value = 0.09;
    swellGain.gain.value = 0.1;
    source.connect(filter).connect(volume).connect(master);
    swell.connect(swellGain).connect(volume.gain);
    source.start();
    swell.start();
    ambientSource = { source, swell };
    ambientTimer = window.setInterval(() => {
      if (enabled) playChirp();
    }, 7200);
  }

  function playChirp() {
    if (!context || !enabled) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1750 + Math.random() * 500, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1100, context.currentTime + 0.16);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
    osc.connect(gain).connect(master);
    osc.start();
    osc.stop(context.currentTime + 0.2);
  }

  function tone(frequency, duration, type, volume, endFrequency) {
    if (!context || !enabled) return;
    const osc = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(frequency, now);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, frequency, volume) {
    if (!context || !enabled) return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = noiseBuffer(duration);
    filter.type = "lowpass";
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    source.connect(filter).connect(gain).connect(master);
    source.start();
    source.stop(context.currentTime + duration);
  }

  async function toggle() {
    const audio = ensureContext();
    if (!audio || !button) return;
    try {
      if (audio.state !== "running") await audio.resume();
      enabled = !enabled;
      if (enabled) {
        startAmbient();
        master.gain.cancelScheduledValues(audio.currentTime);
        master.gain.setTargetAtTime(0.42, audio.currentTime, 0.3);
      } else {
        master.gain.cancelScheduledValues(audio.currentTime);
        master.gain.setTargetAtTime(0.0001, audio.currentTime, 0.12);
      }
      button.setAttribute("aria-pressed", String(enabled));
      button.setAttribute("aria-label", enabled ? "Matikan semua suara" : "Nyalakan suara laut");
    } catch (error) {
      console.error("Tidak dapat mengubah suara laut:", error);
      button.setAttribute("aria-label", "Suara gagal diputar, coba lagi");
    }
  }

  if (!AudioContext) {
    button.disabled = true;
    button.setAttribute("aria-label", "Audio tidak didukung di browser ini");
  } else {
    button.addEventListener("click", toggle);
  }

  window.OceanAudio = {
    play(name) {
      if (!context || !enabled) return;
      if (name === "spin") playNoise(0.32, 1500, 0.12);
      if (name === "splash") {
        playNoise(0.7, 900, 0.2);
        tone(240, 0.5, "sine", 0.08, 90);
      }
      if (name === "flip") tone(640, 0.22, "sine", 0.12, 1180);
      if (name === "pop") {
        tone(650, 0.11, "sine", 0.12, 230);
        playNoise(0.08, 2300, 0.04);
      }
    },
    enableFromInteraction() {
      if (!context) ensureContext();
      if (context && context.state === "suspended") context.resume().catch((error) => {
        console.error("Audio gagal diaktifkan:", error);
      });
    }
  };
})();
