/**
 * SMARTSENSE AI — INTERACTIVE APPLICATION CONTROLLER
 * Intelligent Predictive Maintenance for MSMEs
 * Theme: Enterprise Light Theme & Scroll Reveal Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // --- STATE MANAGEMENT ---
  const state = {
    isAnomaly: false,
    audioEnabled: false,
    currentAsset: 'cnc-01',
    activePipelineStep: 1,
    activeProductTab: 1,
    activeSensor: 'temp',
    audioCtx: null
  };

  // --- 1. SCROLL READING PROGRESS BAR & SCROLL REVEAL ENGINE ---
  const scrollIndicator = document.getElementById('scroll-progress-indicator');
  
  function updateScrollProgress() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (scrollIndicator) {
      scrollIndicator.style.width = `${progress}%`;
    }
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // IntersectionObserver for Professional Company-Style Scroll Reveals
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');

            // Trigger number counter animations if element contains counters
            const counters = entry.target.querySelectorAll('[data-count-to]');
            counters.forEach((cnt) => {
              const targetVal = parseFloat(cnt.getAttribute('data-count-to'));
              const suffix = cnt.getAttribute('data-count-suffix') || '';
              const prefix = cnt.getAttribute('data-count-prefix') || '';
              const duration = 1200;
              const startTime = performance.now();

              function updateCount(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const currentVal = (targetVal * easeOut).toFixed(targetVal % 1 === 0 ? 0 : 1);
                cnt.textContent = `${prefix}${currentVal}${suffix}`;

                if (progress < 1) {
                  requestAnimationFrame(updateCount);
                } else {
                  cnt.textContent = `${prefix}${targetVal}${suffix}`;
                }
              }
              requestAnimationFrame(updateCount);
            });

            // Unobserve once revealed for performance
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback for older browsers
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }

  // --- 2. MOUSE FOLLOW SPOTLIGHT (LIGHT THEME) ---
  const mouseGlow = document.getElementById('mouse-spotlight');
  window.addEventListener('mousemove', (e) => {
    if (mouseGlow) {
      mouseGlow.style.left = `${e.clientX}px`;
      mouseGlow.style.top = `${e.clientY}px`;
    }
  });

  // --- 3. AMBIENT BACKGROUND PARTICLES CANVAS (LIGHT THEME) ---
  const ambientCanvas = document.getElementById('ambient-canvas');
  if (ambientCanvas) {
    const ctx = ambientCanvas.getContext('2d');
    let width = (ambientCanvas.width = window.innerWidth);
    let height = (ambientCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = ambientCanvas.width = window.innerWidth;
      height = ambientCanvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = Math.min(width > 768 ? 35 : 18, 45);

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.25 + 0.08
      });
    }

    function animateAmbient() {
      ctx.clearRect(0, 0, width, height);

      for (let p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(2, 132, 199, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(animateAmbient);
    }
    animateAmbient();
  }

  // --- 4. HERO MACHINE VISUALIZATION PARTICLES CANVAS ---
  const heroCanvas = document.getElementById('hero-machine-canvas');
  if (heroCanvas) {
    const hCtx = heroCanvas.getContext('2d');
    let hWidth = (heroCanvas.width = heroCanvas.offsetWidth || 400);
    let hHeight = (heroCanvas.height = heroCanvas.offsetHeight || 240);

    window.addEventListener('resize', () => {
      if (heroCanvas.offsetWidth) {
        hWidth = heroCanvas.width = heroCanvas.offsetWidth;
        hHeight = heroCanvas.height = heroCanvas.offsetHeight;
      }
    });

    // Sensor origin nodes on the machine schematic
    const sensorOrigins = [
      { x: hWidth * 0.4, y: hHeight * 0.25, color: '#0284C7' }, // Temp
      { x: hWidth * 0.2, y: hHeight * 0.4, color: '#7C3AED' },  // Vib
      { x: hWidth * 0.7, y: hHeight * 0.25, color: '#16A34A' }, // Power
      { x: hWidth * 0.85, y: hHeight * 0.45, color: '#0284C7' } // RPM
    ];

    const dataPackets = [];
    for (let i = 0; i < 15; i++) {
      const orig = sensorOrigins[i % sensorOrigins.length];
      dataPackets.push({
        x: orig.x,
        y: orig.y,
        originX: orig.x,
        originY: orig.y,
        targetX: hWidth * 0.5,
        targetY: hHeight * 0.95,
        progress: Math.random(),
        speed: 0.008 + Math.random() * 0.008,
        color: orig.color
      });
    }

    function animateHeroCanvas() {
      hCtx.clearRect(0, 0, hWidth, hHeight);

      // Draw flowing data packets
      for (let pkt of dataPackets) {
        pkt.progress += pkt.speed;
        if (pkt.progress > 1) {
          pkt.progress = 0;
        }

        const curX = pkt.originX + (pkt.targetX - pkt.originX) * pkt.progress;
        const curY = pkt.originY + (pkt.targetY - pkt.originY) * pkt.progress;

        hCtx.beginPath();
        hCtx.arc(curX, curY, 3, 0, Math.PI * 2);
        hCtx.fillStyle = state.isAnomaly && pkt.color === '#7C3AED' ? '#D97706' : pkt.color;
        hCtx.shadowColor = hCtx.fillStyle;
        hCtx.shadowBlur = 5;
        hCtx.fill();
        hCtx.shadowBlur = 0;
      }
      requestAnimationFrame(animateHeroCanvas);
    }
    animateHeroCanvas();
  }

  // --- 5. MINI WAVEFORM GENERATORS FOR CORE HOOK CARDS ---
  function initMiniWaveforms() {
    const waveConfigs = [
      { id: 'waveform-temp', color: '#0284C7', freq: 0.05, amp: 8 },
      { id: 'waveform-vib', color: '#7C3AED', freq: 0.12, amp: 12 },
      { id: 'waveform-pwr', color: '#16A34A', freq: 0.08, amp: 10 },
      { id: 'waveform-pat', color: '#2563EB', freq: 0.03, amp: 7 }
    ];

    waveConfigs.forEach((cfg) => {
      const cvs = document.getElementById(cfg.id);
      if (!cvs) return;
      const ctx = cvs.getContext('2d');
      let offset = 0;

      function renderWave() {
        const w = (cvs.width = cvs.offsetWidth || 200);
        const h = (cvs.height = cvs.offsetHeight || 40);
        ctx.clearRect(0, 0, w, h);
        ctx.beginPath();
        ctx.strokeStyle = state.isAnomaly && cfg.id === 'waveform-vib' ? '#D97706' : cfg.color;
        ctx.lineWidth = 2;

        for (let x = 0; x < w; x++) {
          const currentAmp = state.isAnomaly && cfg.id === 'waveform-vib' ? cfg.amp * 1.8 : cfg.amp;
          const y = h / 2 + Math.sin(x * cfg.freq + offset) * currentAmp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        offset += 0.04;
        requestAnimationFrame(renderWave);
      }
      renderWave();
    });
  }
  initMiniWaveforms();

  // --- 6. REAL-TIME MULTI-SIGNAL TELEMETRY CHART (LIGHT THEME CHART.JS) ---
  const telemetryCanvas = document.getElementById('telemetryChart');
  let telemetryChart = null;

  const normalChartData = {
    labels: ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00'],
    vibration: [2.1, 2.3, 2.2, 2.4, 2.3, 2.5, 2.4, 2.4, 2.4],
    temperature: [64, 65, 66, 67, 68, 68, 68, 69, 68],
    power: [4.6, 4.7, 4.8, 4.8, 4.7, 4.9, 4.8, 4.8, 4.8]
  };

  const anomalyChartData = {
    labels: ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00'],
    vibration: [2.1, 2.3, 2.2, 2.4, 2.6, 3.4, 4.9, 6.8, 7.2], // Spike
    temperature: [64, 65, 66, 67, 68, 71, 74, 78, 81],       // Thermal rise
    power: [4.6, 4.7, 4.8, 4.8, 5.0, 5.2, 5.5, 5.8, 6.1]       // Power increase
  };

  if (telemetryCanvas) {
    const ctx = telemetryCanvas.getContext('2d');

    telemetryChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: normalChartData.labels,
        datasets: [
          {
            label: 'Vibration (mm/s)',
            data: [...normalChartData.vibration],
            borderColor: '#0284C7',
            backgroundColor: 'rgba(2, 132, 199, 0.08)',
            borderWidth: 2.5,
            pointRadius: 4,
            pointBackgroundColor: '#0284C7',
            pointBorderColor: '#FFFFFF',
            pointBorderWidth: 2,
            tension: 0.35,
            fill: true,
            yAxisID: 'yVib'
          },
          {
            label: 'Temperature (°C)',
            data: [...normalChartData.temperature],
            borderColor: '#D97706',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 3.5,
            pointBackgroundColor: '#D97706',
            tension: 0.3,
            yAxisID: 'yTemp'
          },
          {
            label: 'Power (kW)',
            data: [...normalChartData.power],
            borderColor: '#7C3AED',
            backgroundColor: 'transparent',
            borderWidth: 2,
            pointRadius: 3.5,
            pointBackgroundColor: '#7C3AED',
            tension: 0.3,
            yAxisID: 'yPower'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#FFFFFF',
            titleColor: '#0F172A',
            bodyColor: '#334155',
            borderColor: '#E2E8F0',
            borderWidth: 1,
            padding: 12,
            boxPadding: 4,
            usePointStyle: true,
            titleFont: { family: 'Manrope', size: 12, weight: 'bold' },
            bodyFont: { family: 'JetBrains Mono', size: 11 }
          }
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(226, 232, 240, 0.8)'
            },
            ticks: {
              color: '#64748B',
              font: { family: 'JetBrains Mono', size: 10 }
            }
          },
          yVib: {
            type: 'linear',
            position: 'left',
            min: 0,
            max: 10,
            grid: {
              color: 'rgba(226, 232, 240, 0.8)'
            },
            ticks: {
              color: '#0284C7',
              font: { family: 'JetBrains Mono', size: 10, weight: 'bold' },
              callback: (val) => val + ' mm/s'
            }
          },
          yTemp: {
            type: 'linear',
            position: 'right',
            min: 40,
            max: 100,
            grid: { display: false },
            ticks: {
              color: '#D97706',
              font: { family: 'JetBrains Mono', size: 10, weight: 'bold' },
              callback: (val) => val + '°C'
            }
          },
          yPower: {
            type: 'linear',
            position: 'right',
            min: 0,
            max: 10,
            grid: { display: false },
            ticks: { display: false }
          }
        }
      }
    });
  }

  // --- 7. AUDIO FEEDBACK HELPER (WEB AUDIO API) ---
  function playTone(type) {
    if (!state.audioEnabled) return;
    try {
      if (!state.audioCtx) {
        state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(state.audioCtx.destination);

      if (type === 'anomaly') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(440, state.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(220, state.audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.12, state.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, state.audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(state.audioCtx.currentTime + 0.3);
      } else if (type === 'reset') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(330, state.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(660, state.audioCtx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.08, state.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, state.audioCtx.currentTime + 0.2);
        osc.start();
        osc.stop(state.audioCtx.currentTime + 0.2);
      } else if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, state.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.04, state.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, state.audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(state.audioCtx.currentTime + 0.05);
      }
    } catch (err) {
      console.warn('Audio feedback error:', err);
    }
  }

  // Audio Toggle Button
  const audioBtn = document.getElementById('audio-toggle-btn');
  const audioIcon = document.getElementById('audio-icon');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      state.audioEnabled = !state.audioEnabled;
      if (state.audioEnabled) {
        audioIcon.setAttribute('data-lucide', 'volume-2');
        audioBtn.classList.add('text-[#0284C7]', 'border-[#0284C7]');
        playTone('click');
      } else {
        audioIcon.setAttribute('data-lucide', 'volume-x');
        audioBtn.classList.remove('text-[#0284C7]', 'border-[#0284C7]');
      }
      if (window.lucide) lucide.createIcons();
    });
  }

  // --- 8. SIMULATE ANOMALY INTERACTIVE SYSTEM (LIGHT THEME) ---
  function updateAnomalyUI(isAnomaly) {
    state.isAnomaly = isAnomaly;

    // Elements
    const anomalyBtnLabel = document.getElementById('anomaly-btn-label');
    const anomalyBtnIcon = document.getElementById('anomaly-btn-icon');
    const quickAnomalyText = document.getElementById('quick-anomaly-text');
    const quickPingDot = document.getElementById('quick-ping-dot');
    const quickSolidDot = document.getElementById('quick-solid-dot');
    const resetBtn = document.getElementById('dashboard-reset-btn');
    const dashBox = document.getElementById('main-dashboard-box');

    // Hero Elements
    const heroHealthVal = document.getElementById('hero-health-val');
    const heroHealthStatus = document.getElementById('hero-health-status');
    const heroTempVal = document.getElementById('hero-temp-val');
    const heroVibVal = document.getElementById('hero-vib-val');
    const heroVibStatus = document.getElementById('hero-vib-status');
    const heroPwrVal = document.getElementById('hero-pwr-val');
    const heroStatusCircle = document.getElementById('hero-status-circle');
    const heroStatusText = document.getElementById('hero-status-text');
    const heroAiBadge = document.getElementById('hero-ai-badge');
    const heroPulseDot = document.getElementById('hero-pulse-dot');
    const heroFlowAlert = document.getElementById('hero-flow-alert');

    // Dashboard KPI Elements
    const dashHealthScore = document.getElementById('dash-health-score');
    const dashHealthStatus = document.getElementById('dash-health-status');
    const dashHealthBar = document.getElementById('dash-health-bar');
    const dashTempVal = document.getElementById('dash-temp-val');
    const dashTempStatus = document.getElementById('dash-temp-status');
    const dashTempBar = document.getElementById('dash-temp-bar');
    const dashVibVal = document.getElementById('dash-vib-val');
    const dashVibStatus = document.getElementById('dash-vib-status');
    const dashVibBar = document.getElementById('dash-vib-bar');
    const dashPwrVal = document.getElementById('dash-pwr-val');
    const dashPwrStatus = document.getElementById('dash-pwr-status');
    const dashPwrBar = document.getElementById('dash-pwr-bar');

    // Alert Card Elements
    const alertContainer = document.getElementById('alert-card-container');
    const alertBadge = document.getElementById('alert-badge');
    const alertTitle = document.getElementById('alert-title');
    const alertDesc = document.getElementById('alert-desc');
    const alertAction = document.getElementById('alert-action');
    const alertActionBtn = document.getElementById('alert-action-btn');
    const chartMarkerText = document.getElementById('chart-marker-text');
    const summaryEstFailure = document.getElementById('summary-est-failure');

    if (isAnomaly) {
      playTone('anomaly');

      // Update Buttons
      if (anomalyBtnLabel) anomalyBtnLabel.textContent = 'Reset Simulation';
      if (quickAnomalyText) quickAnomalyText.textContent = 'RESET NORMAL';
      if (resetBtn) resetBtn.classList.remove('hidden');
      if (quickPingDot) quickPingDot.className = 'animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D97706] opacity-75';
      if (quickSolidDot) quickSolidDot.className = 'relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D97706]';
      if (dashBox) dashBox.classList.add('anomaly-active-glow');

      // Hero HUD Update
      if (heroHealthVal) {
        heroHealthVal.textContent = '68%';
        heroHealthVal.className = 'font-mono text-lg font-bold text-[#D97706]';
      }
      if (heroHealthStatus) {
        heroHealthStatus.textContent = 'Warning (Degrading)';
        heroHealthStatus.className = 'text-[10px] text-[#D97706] font-bold';
      }
      if (heroTempVal) heroTempVal.textContent = '78°C';
      if (heroVibVal) {
        heroVibVal.textContent = '6.8';
        heroVibVal.className = 'font-mono text-lg font-bold text-[#DC2626]';
      }
      if (heroVibStatus) {
        heroVibStatus.textContent = 'High Anomaly';
        heroVibStatus.className = 'text-[10px] text-[#DC2626] font-bold';
      }
      if (heroPwrVal) heroPwrVal.textContent = '5.8';
      if (heroStatusText) heroStatusText.textContent = 'WARNING';
      if (heroAiBadge) {
        heroAiBadge.className = 'px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-[#D97706] text-[11px] font-mono font-bold flex items-center gap-1.5 shadow-sm animate-pulse';
      }
      if (heroPulseDot) heroPulseDot.className = 'w-2.5 h-2.5 rounded-full bg-[#D97706] animate-ping';
      if (heroFlowAlert) heroFlowAlert.className = 'text-[#DC2626] font-bold animate-pulse';

      // Dashboard KPI Updates
      if (dashHealthScore) {
        dashHealthScore.textContent = '68%';
        dashHealthScore.className = 'text-3xl font-heading font-extrabold text-[#D97706]';
      }
      if (dashHealthStatus) {
        dashHealthStatus.textContent = 'Warning Condition';
        dashHealthStatus.className = 'text-xs font-mono text-[#D97706] font-bold';
      }
      if (dashHealthBar) {
        dashHealthBar.style.width = '68%';
        dashHealthBar.className = 'h-full bg-[#D97706] transition-all duration-500';
      }

      if (dashTempVal) dashTempVal.textContent = '78°C';
      if (dashTempStatus) dashTempStatus.textContent = 'Elevated (+10°C Delta)';
      if (dashTempBar) {
        dashTempBar.style.width = '82%';
        dashTempBar.className = 'h-full bg-[#D97706] transition-all duration-500';
      }

      if (dashVibVal) {
        dashVibVal.textContent = '6.8';
        dashVibVal.className = 'text-3xl font-heading font-extrabold text-[#DC2626]';
      }
      if (dashVibStatus) {
        dashVibStatus.textContent = 'Abnormal Spike';
        dashVibStatus.className = 'text-xs font-mono text-[#DC2626] font-bold ml-auto';
      }
      if (dashVibBar) {
        dashVibBar.style.width = '88%';
        dashVibBar.className = 'h-full bg-[#DC2626] transition-all duration-500';
      }

      if (dashPwrVal) dashPwrVal.textContent = '5.8';
      if (dashPwrStatus) {
        dashPwrStatus.textContent = 'High Load Friction';
        dashPwrStatus.className = 'text-xs font-mono text-[#D97706] font-bold ml-auto';
      }
      if (dashPwrBar) {
        dashPwrBar.style.width = '75%';
        dashPwrBar.className = 'h-full bg-[#D97706] transition-all duration-500';
      }

      // Early Warning Alert Card Trigger
      if (alertContainer) alertContainer.classList.add('anomaly-alert-card');
      if (alertBadge) {
        alertBadge.className = 'px-2.5 py-1 rounded-full bg-red-100 border border-red-300 text-[#DC2626] text-xs font-mono font-bold flex items-center gap-1.5 shadow-sm animate-pulse';
        alertBadge.innerHTML = '<i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i> ⚠ EARLY WARNING';
      }
      if (alertTitle) {
        alertTitle.textContent = 'Unusual vibration pattern detected.';
        alertTitle.className = 'text-base font-heading font-bold text-slate-900 mb-2';
      }
      if (alertDesc) {
        alertDesc.textContent = 'Spectral FFT analysis indicates high-amplitude harmonics at 120 Hz (Axis-Z). Early bearing cage degradation detected.';
      }
      if (alertAction) {
        alertAction.innerHTML = '<i data-lucide="wrench" class="w-3.5 h-3.5 text-[#D97706]"></i> Schedule inspection (Lubrication & Bearing Check)';
        alertAction.className = 'text-xs font-bold text-[#D97706] flex items-center gap-2';
      }
      if (alertActionBtn) {
        alertActionBtn.className = 'w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-gradient-to-r from-[#D97706] to-[#DC2626] text-white shadow-md hover:brightness-105 transition-all flex items-center justify-center gap-2';
        alertActionBtn.innerHTML = '<i data-lucide="calendar-plus" class="w-3.5 h-3.5"></i> <span>Create Inspection Work Order</span>';
      }

      if (chartMarkerText) {
        chartMarkerText.innerHTML = '<span class="text-[#DC2626] font-bold">⚠ Anomaly Spike Detected at 13:30 (FFT 120Hz)</span>';
      }
      if (summaryEstFailure) {
        summaryEstFailure.textContent = '~ 72 Operating Hours (Action Required)';
        summaryEstFailure.className = 'text-[#D97706] font-bold';
      }

      // Update Chart to Anomaly Curves
      if (telemetryChart) {
        telemetryChart.data.datasets[0].data = [...anomalyChartData.vibration];
        telemetryChart.data.datasets[0].borderColor = '#DC2626';
        telemetryChart.data.datasets[0].backgroundColor = 'rgba(220, 38, 38, 0.12)';
        telemetryChart.data.datasets[0].pointBackgroundColor = '#DC2626';

        telemetryChart.data.datasets[1].data = [...anomalyChartData.temperature];
        telemetryChart.data.datasets[2].data = [...anomalyChartData.power];
        telemetryChart.update();
      }
    } else {
      playTone('reset');

      // Return to Normal
      if (anomalyBtnLabel) anomalyBtnLabel.textContent = 'Simulate Anomaly';
      if (quickAnomalyText) quickAnomalyText.textContent = 'SIMULATE ANOMALY';
      if (resetBtn) resetBtn.classList.add('hidden');
      if (quickPingDot) quickPingDot.className = 'animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0284C7] opacity-75';
      if (quickSolidDot) quickSolidDot.className = 'relative inline-flex rounded-full h-2.5 w-2.5 bg-[#0284C7]';
      if (dashBox) dashBox.classList.remove('anomaly-active-glow');

      // Hero Reset
      if (heroHealthVal) {
        heroHealthVal.textContent = '94%';
        heroHealthVal.className = 'font-mono text-lg font-bold text-[#16A34A]';
      }
      if (heroHealthStatus) {
        heroHealthStatus.textContent = 'Excellent';
        heroHealthStatus.className = 'text-[10px] text-[#16A34A] font-bold';
      }
      if (heroTempVal) heroTempVal.textContent = '68°C';
      if (heroVibVal) {
        heroVibVal.textContent = '2.4';
        heroVibVal.className = 'font-mono text-lg font-bold text-[#0284C7]';
      }
      if (heroVibStatus) {
        heroVibStatus.textContent = 'Stable';
        heroVibStatus.className = 'text-[10px] text-[#0284C7] font-bold';
      }
      if (heroPwrVal) heroPwrVal.textContent = '4.8';
      if (heroStatusText) heroStatusText.textContent = 'NORMAL';
      if (heroAiBadge) {
        heroAiBadge.className = 'px-2.5 py-1 rounded-full bg-[#16A34A]/10 border border-[#16A34A]/30 text-[#16A34A] text-[11px] font-mono font-bold flex items-center gap-1.5';
      }
      if (heroPulseDot) heroPulseDot.className = 'w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-pulse';
      if (heroFlowAlert) heroFlowAlert.className = 'text-[#16A34A] font-bold';

      // Dashboard KPI Reset
      if (dashHealthScore) {
        dashHealthScore.textContent = '94%';
        dashHealthScore.className = 'text-3xl font-heading font-extrabold text-[#16A34A]';
      }
      if (dashHealthStatus) {
        dashHealthStatus.textContent = 'Excellent';
        dashHealthStatus.className = 'text-xs font-mono text-[#16A34A] font-bold';
      }
      if (dashHealthBar) {
        dashHealthBar.style.width = '94%';
        dashHealthBar.className = 'h-full bg-[#16A34A] transition-all duration-500';
      }

      if (dashTempVal) dashTempVal.textContent = '68°C';
      if (dashTempStatus) dashTempStatus.textContent = 'Normal (Limit: 85°C)';
      if (dashTempBar) {
        dashTempBar.style.width = '62%';
        dashTempBar.className = 'h-full bg-[#0284C7] transition-all duration-500';
      }

      if (dashVibVal) {
        dashVibVal.textContent = '2.4';
        dashVibVal.className = 'text-3xl font-heading font-extrabold text-[#0284C7]';
      }
      if (dashVibStatus) {
        dashVibStatus.textContent = 'Stable';
        dashVibStatus.className = 'text-xs font-mono text-[#0284C7] font-bold ml-auto';
      }
      if (dashVibBar) {
        dashVibBar.style.width = '45%';
        dashVibBar.className = 'h-full bg-[#7C3AED] transition-all duration-500';
      }

      if (dashPwrVal) dashPwrVal.textContent = '4.8';
      if (dashPwrStatus) {
        dashPwrStatus.textContent = 'Optimal';
        dashPwrStatus.className = 'text-xs font-mono text-[#16A34A] font-bold ml-auto';
      }
      if (dashPwrBar) {
        dashPwrBar.style.width = '50%';
        dashPwrBar.className = 'h-full bg-[#16A34A] transition-all duration-500';
      }

      // Alert Reset
      if (alertContainer) alertContainer.classList.remove('anomaly-alert-card');
      if (alertBadge) {
        alertBadge.className = 'px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-[#16A34A] text-xs font-mono font-bold flex items-center gap-1.5';
        alertBadge.innerHTML = '<i data-lucide="check-circle" class="w-3.5 h-3.5"></i> SYSTEM NOMINAL';
      }
      if (alertTitle) {
        alertTitle.textContent = 'All Telemetry Operating Within Safe Baselines';
      }
      if (alertDesc) {
        alertDesc.textContent = 'AI autoencoder models indicate zero harmonic distortion or thermal creep. Machine is running under optimal load.';
      }
      if (alertAction) {
        alertAction.innerHTML = '<i data-lucide="calendar" class="w-3.5 h-3.5 text-[#0284C7]"></i> Continue Standard Operations';
        alertAction.className = 'text-xs font-bold text-slate-800 flex items-center gap-2';
      }
      if (alertActionBtn) {
        alertActionBtn.className = 'w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all flex items-center justify-center gap-2';
        alertActionBtn.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5"></i> <span>Acknowledge Status</span>';
      }

      if (chartMarkerText) {
        chartMarkerText.innerHTML = '<span class="text-slate-600 font-bold">AI Confidence: 99.2%</span>';
      }
      if (summaryEstFailure) {
        summaryEstFailure.textContent = '> 1,800 Hours';
        summaryEstFailure.className = 'text-slate-900 font-bold';
      }

      // Restore Normal Chart
      if (telemetryChart) {
        telemetryChart.data.datasets[0].data = [...normalChartData.vibration];
        telemetryChart.data.datasets[0].borderColor = '#0284C7';
        telemetryChart.data.datasets[0].backgroundColor = 'rgba(2, 132, 199, 0.08)';
        telemetryChart.data.datasets[0].pointBackgroundColor = '#0284C7';

        telemetryChart.data.datasets[1].data = [...normalChartData.temperature];
        telemetryChart.data.datasets[2].data = [...normalChartData.power];
        telemetryChart.update();
      }
    }

    if (window.lucide) lucide.createIcons();
  }

  // Bind Simulate Anomaly triggers
  const mainAnomalyBtn = document.getElementById('dashboard-anomaly-toggle');
  const quickAnomalyBtn = document.getElementById('quick-anomaly-btn');
  const resetBtn = document.getElementById('dashboard-reset-btn');

  if (mainAnomalyBtn) {
    mainAnomalyBtn.addEventListener('click', () => {
      updateAnomalyUI(!state.isAnomaly);
    });
  }

  if (quickAnomalyBtn) {
    quickAnomalyBtn.addEventListener('click', () => {
      updateAnomalyUI(!state.isAnomaly);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      updateAnomalyUI(false);
    });
  }

  // --- 9. HOW IT WORKS 7-STAGE PIPELINE ---
  const pipelineData = {
    1: {
      num: '01 — SENSE',
      tag: 'Sensor Layer Acquisition',
      title: 'Sensors collect multi-axial machine data in real time.',
      desc: 'Non-invasive IoT sensor nodes mounted on machine housings continuously measure high-frequency vibration (accelerometers), casing & bearing temperatures (RTDs/thermistors), and operating current draw (CT clamps).',
      bullets: ['High-Frequency Sampling (1kHz)', 'Non-Invasive MSME Retrofit'],
      icon: 'radio',
      status: 'Active Telemetry Ingestion'
    },
    2: {
      num: '02 — COLLECT',
      tag: 'Edge Telemetry Buffer',
      title: 'Telemetry is continuously captured and sanitized.',
      desc: 'Edge gateways aggregate sensor packets, filter environmental noise, apply analog-to-digital conversions, and buffer data before secure transmission.',
      bullets: ['Noise Reduction Filtering', 'Zero Data Packet Drop'],
      icon: 'database',
      status: 'Edge Ingestion Synchronized'
    },
    3: {
      num: '03 — ANALYZE',
      tag: 'AI Multi-Signal Modeling',
      title: 'AI studies temperature, vibration, power and operating patterns.',
      desc: 'Feature engineering pipelines transform raw waveforms using Fast Fourier Transforms (FFT) to extract spectral peaks, RMS velocities, and current signatures.',
      bullets: ['Fast Fourier Transform (FFT)', 'Thermal Differential Rates'],
      icon: 'cpu',
      status: 'Multi-Signal Tensor Analysis'
    },
    4: {
      num: '04 — DETECT',
      tag: 'Anomaly Recognition',
      title: 'Abnormal machine behavior is identified immediately.',
      desc: 'Unsupervised machine learning models (Isolation Forests and LSTM Autoencoders) evaluate sensor vectors against machine-specific healthy baselines.',
      bullets: ['Subtle Micro-Degradation Alert', 'Sub-second Anomaly Tripping'],
      icon: 'scan-line',
      status: 'Continuous Anomaly Scan'
    },
    5: {
      num: '05 — PREDICT',
      tag: 'RUL Estimation',
      title: 'Potential failure conditions are estimated.',
      desc: 'Predictive neural networks project wear trajectories to calculate Remaining Useful Life (RUL), identifying days before critical failure happens.',
      bullets: ['Remaining Useful Life (RUL)', 'Wear Trajectory Curves'],
      icon: 'trending-up',
      status: 'Degradation Model Active'
    },
    6: {
      num: '06 — ALERT',
      tag: 'Early Warning Trigger',
      title: 'Maintenance teams receive an early warning.',
      desc: 'Actionable alerts with prioritized severity ratings and clear diagnosis are instantly pushed to the shop floor command center and mobile devices.',
      bullets: ['Contextual Priority Scoring', 'SMS / Email / Webhook Alerts'],
      icon: 'bell-ring',
      status: 'Real-Time Notification Dispatch'
    },
    7: {
      num: '07 — ACT',
      tag: 'Proactive Maintenance',
      title: 'Maintenance can be planned before breakdown.',
      desc: 'Workshop leads schedule inspections, lubrication, or bearing replacements during planned changeovers without sacrificing valuable manufacturing hours.',
      bullets: ['Zero Unplanned Stoppages', 'Prolonged Capital Asset Lifespan'],
      icon: 'check-circle-2',
      status: 'Proactive Action Closed-Loop'
    }
  };

  const pipelineButtons = document.querySelectorAll('.pipeline-step-btn');
  const pipelineProgressBar = document.getElementById('pipeline-progress-bar');
  const pStepNum = document.getElementById('pipeline-step-num');
  const pStepTag = document.getElementById('pipeline-step-tag');
  const pStepTitle = document.getElementById('pipeline-step-title');
  const pStepDesc = document.getElementById('pipeline-step-desc');
  const pStepBullets = document.getElementById('pipeline-step-bullets');
  const pIconBox = document.getElementById('pipeline-icon-box');
  const pStatusText = document.getElementById('pipeline-status-text');

  pipelineButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const step = parseInt(btn.getAttribute('data-step'), 10);
      state.activePipelineStep = step;
      playTone('click');

      // Update button styles
      pipelineButtons.forEach((b) => {
        b.classList.remove('active-pipeline-step');
        b.classList.add('border-slate-200');
        b.querySelector('span:first-child').classList.remove('text-[#0284C7]');
        b.querySelector('span:first-child').classList.add('text-slate-500');
      });

      btn.classList.add('active-pipeline-step');
      btn.classList.remove('border-slate-200');
      btn.querySelector('span:first-child').classList.add('text-[#0284C7]');
      btn.querySelector('span:first-child').classList.remove('text-slate-500');

      // Update progress bar
      if (pipelineProgressBar) {
        pipelineProgressBar.style.width = `${(step / 7) * 100}%`;
      }

      // Update detail card content
      const data = pipelineData[step];
      if (data) {
        if (pStepNum) pStepNum.textContent = data.num;
        if (pStepTag) pStepTag.textContent = data.tag;
        if (pStepTitle) pStepTitle.textContent = data.title;
        if (pStepDesc) pStepDesc.textContent = data.desc;
        if (pStatusText) pStatusText.textContent = data.status;

        if (pStepBullets) {
          pStepBullets.innerHTML = data.bullets
            .map(
              (b) => `
              <div class="flex items-center gap-2 text-xs font-mono text-slate-700 font-medium">
                <i data-lucide="check-circle-2" class="w-4 h-4 text-[#0284C7]"></i> ${b}
              </div>
            `
            )
            .join('');
        }

        if (pIconBox) {
          pIconBox.innerHTML = `<i data-lucide="${data.icon}" class="w-10 h-10"></i>`;
        }

        if (window.lucide) lucide.createIcons();
      }
    });
  });

  // --- 10. SENSOR EXPLORER SCHEMATIC SWITCHER ---
  const sensorData = {
    temp: {
      name: 'Temperature Sensor',
      icon: '🌡️',
      type: 'RTD Thermal Probe · Contact-based',
      node: 'Active Node S1',
      color: '#0284C7',
      measures: 'Continuous surface contact temperatures of bearing housings, motor stator shells, and gearbox oil sumps.',
      matters: 'Friction from degraded lubrication, excessive radial load, or stator winding short circuits immediately produces thermal buildup before catastrophic seizure.',
      uses: 'Correlates ambient workshop temperatures with real-time machine thermal curves, computing thermal differential rates (dT/dt) to flag abnormal frictional trends.'
    },
    vib: {
      name: 'Vibration Accelerometer',
      icon: '〰️',
      type: 'Tri-Axial Piezoelectric Accelerometer',
      node: 'Active Node S2',
      color: '#7C3AED',
      measures: 'Tri-axial acceleration (X, Y, Z axes), RMS velocity, and high-frequency shock pulse oscillations up to 10 kHz.',
      matters: 'Mechanical unbalance, shaft misalignment, mechanical looseness, and bearing race spalling create distinct vibration frequencies.',
      uses: 'Performs onboard Fast Fourier Transform (FFT) to isolate specific defect frequencies (BPFO, BPFI, BSF, FTF) and detect micro-cracks before they propagate.'
    },
    pwr: {
      name: 'Current / Power CT Clamp',
      icon: '⚡',
      type: 'Split-Core Current Transformer (CT Clamp)',
      node: 'Active Node S3',
      color: '#16A34A',
      measures: 'True active power (kW), instantaneous 3-phase current draw (Amperes), power factor, and harmonic distortion.',
      matters: 'Motor Current Signature Analysis (MCSA) flags rotor bar cracks, stator eccentricity, and excessive mechanical drag before motor burnouts.',
      uses: 'Tracks power-to-load ratios to alert operators when a machine is consuming excess electrical energy due to internal mechanical drag.'
    }
  };

  const sensorButtons = document.querySelectorAll('.sensor-tab-btn');
  const sDetailIcon = document.getElementById('sensor-detail-icon');
  const sDetailName = document.getElementById('sensor-detail-name');
  const sDetailType = document.getElementById('sensor-detail-type');
  const sDetailMeasures = document.getElementById('sensor-detail-measures');
  const sDetailMatters = document.getElementById('sensor-detail-matters');
  const sDetailUses = document.getElementById('sensor-detail-uses');

  sensorButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sensorKey = btn.getAttribute('data-sensor');
      state.activeSensor = sensorKey;
      playTone('click');

      sensorButtons.forEach((b) => {
        b.classList.remove('active-sensor-btn');
        b.classList.add('border-slate-200');
      });

      btn.classList.add('active-sensor-btn');
      btn.classList.remove('border-slate-200');

      const data = sensorData[sensorKey];
      if (data) {
        if (sDetailIcon) sDetailIcon.textContent = data.icon;
        if (sDetailName) sDetailName.textContent = data.name;
        if (sDetailType) {
          sDetailType.textContent = data.type;
          sDetailType.style.color = data.color;
        }
        if (sDetailMeasures) sDetailMeasures.textContent = data.measures;
        if (sDetailMatters) sDetailMatters.textContent = data.matters;
        if (sDetailUses) sDetailUses.textContent = data.uses;
      }
    });
  });

  // --- 11. PRODUCT EXPERIENCE 3D TABS ---
  const productTabs = document.querySelectorAll('.product-tab-btn');
  const productScreens = {
    1: document.getElementById('product-screen-1'),
    2: document.getElementById('product-screen-2'),
    3: document.getElementById('product-screen-3')
  };

  productTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const tabNum = parseInt(tab.getAttribute('data-tab'), 10);
      state.activeProductTab = tabNum;
      playTone('click');

      productTabs.forEach((t) => {
        t.className = 'product-tab-btn px-5 py-2.5 rounded-xl font-mono text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:border-slate-300 transition-all';
      });

      tab.className = 'product-tab-btn px-5 py-2.5 rounded-xl font-mono text-xs font-bold bg-[#0284C7] text-white shadow-md transition-all';

      Object.keys(productScreens).forEach((k) => {
        if (productScreens[k]) {
          if (parseInt(k, 10) === tabNum) {
            productScreens[k].classList.remove('hidden');
          } else {
            productScreens[k].classList.add('hidden');
          }
        }
      });
    });
  });

  // --- 12. TECHNOLOGY STACK CATEGORY FILTER ---
  const techFilterButtons = document.querySelectorAll('.tech-filter-btn');
  const techCards = document.querySelectorAll('.tech-card');

  techFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-tech');
      playTone('click');

      techFilterButtons.forEach((b) => {
        b.className = 'tech-filter-btn px-4 py-1.5 rounded-full text-xs font-mono font-bold bg-white text-slate-700 border border-slate-200 hover:border-slate-300';
      });

      btn.className = 'tech-filter-btn px-4 py-1.5 rounded-full text-xs font-mono font-bold bg-[#0284C7] text-white shadow-sm';

      techCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // --- 13. SCROLL SPY & STICKY NAVBAR ---
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.pageYOffset + 200;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('data-nav') === current) {
        link.classList.add('active');
      }
    });
  });

  // Mobile Menu Toggle & Escape Key
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    mobileLinks.forEach((l) => {
      l.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
      }
    });
  }
});
