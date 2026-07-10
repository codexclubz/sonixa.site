/* ==========================================
   SONIXA FRONTEND LOGIC (CLIENT CONTROL)
   ========================================== */

// Bot command database
const COMMAND_DATABASE = [
  // Music Category
  { name: 'play', cat: 'music', desc: 'Streams audio from YouTube, Spotify, Apple Music, or SoundCloud directly into your voice channel.', syntax: '/play query: Travis Scott Stargazing' },
  { name: 'pause', cat: 'music', desc: 'Pauses the currently playing track.', syntax: '/pause' },
  { name: 'resume', cat: 'music', desc: 'Resumes the paused music playback.', syntax: '/resume' },
  { name: 'stop', cat: 'music', desc: 'Stops music, clears the queue, and disconnects the bot from voice.', syntax: '/stop' },
  { name: 'nowplaying', cat: 'music', desc: 'Displays detailed album cover and progress bar for the active track.', syntax: '/nowplaying' },
  { name: 'skip', cat: 'music', desc: 'Skips the active song and plays the next item in the queue.', syntax: '/skip' },
  { name: 'voteskip', cat: 'music', desc: 'Starts a vote to skip the track. Requires 50% approval from active listeners.', syntax: '/voteskip' },
  
  // Queue Category
  { name: 'queue', cat: 'queue', desc: 'Displays the full list of upcoming tracks, who requested them, and total length.', syntax: '/queue' },
  { name: 'clear', cat: 'queue', desc: 'Removes all tracks in the queue list except the playing track.', syntax: '/clear' },
  { name: 'remove', cat: 'queue', desc: 'Removes a specific track from the queue list by its position number.', syntax: '/remove position: 3' },
  { name: 'shuffle', cat: 'queue', desc: 'Randomly shuffles the upcoming tracks in the active music queue.', syntax: '/shuffle' },
  { name: 'loop', cat: 'queue', desc: 'Toggles repeat modes: repeat current song, repeat full queue, or disabled.', syntax: '/loop mode: track' },

  // Filters Category
  { name: 'filter', cat: 'filters', desc: 'Applies real-time sound processor filters: nightcore, 8d, vaporwave, slowmo.', syntax: '/filter type: nightcore' },
  { name: 'bassboost', cat: 'filters', desc: 'Adjusts the bass equalizer level from none, low, medium, to extreme.', syntax: '/bassboost level: extreme' },

  // Utility Category
  { name: 'help', cat: 'utility', desc: 'Displays support contacts and directory lists for all available commands.', syntax: '/help command: play' },
  { name: 'ping', cat: 'utility', desc: 'Checks response latency to the Discord Gateway and websocket nodes.', syntax: '/ping' },
  { name: 'uptime', cat: 'utility', desc: 'Displays elapsed running time of the core bot shard processes.', syntax: '/uptime' },

  // Premium Category
  { name: 'autoplay', cat: 'premium', desc: 'Premium exclusive: Auto-queues highly matching tracks when list expires.', syntax: '/autoplay' },
  { name: 'volume', cat: 'premium', desc: 'Premium exclusive: Changes playback volume levels (0% to 200%).', syntax: '/volume percent: 120' },
  { name: '247', cat: 'premium', desc: 'Premium exclusive: Lock the bot in the voice channel permanently.', syntax: '/247' },

  // Playlist Category
  { name: 'playlist play', cat: 'playlist', desc: 'Loads and streams one of your saved custom server audio playlists.', syntax: '/playlist play name: ChillVibes' },
  { name: 'playlist save', cat: 'playlist', desc: 'Saves your current active server queue as a permanent playlist.', syntax: '/playlist save name: GamingParty' },

  // Settings Category
  { name: 'prefix', cat: 'settings', desc: 'Changes the text command prefix for classic chat commands (Admins only).', syntax: '/prefix prefix: ?' },
  { name: 'djrole', cat: 'settings', desc: 'Locks specific commands to users possessing the DJ role (Admins only).', syntax: '/djrole role: @DJ' }
];

// Active client stats state cache
let currentStats = {
  guildCount: 0,
  userCount: 0,
  ping: 0,
  activeVoiceConnections: 0,
  totalCommands: 0
};

// Initial document loading handler
window.addEventListener('DOMContentLoaded', () => {
  // Navigation hamburger controller
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking links
    document.querySelectorAll('.nav-link, .nav-actions a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  // Navbar scrolled class toggle
  window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Init page router
  initRouter();
  
  // Init floating particle canvas
  initParticles();

  // Load commands list view
  renderCommands('all');
  initCommandsSearch();

  // Login Portal simulation
  initLoginMock();

  // Initial load delay loader simulation
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
    }
    // Start background api statistics update polling
    fetchStats();
    setInterval(fetchStats, 5000);
    // Start performance metrics drift updates
    setInterval(updatePerformanceMetrics, 2500);
  }, 2000);

  // Mocks docs click
  const docsBtn = document.getElementById('btn-docs-mock');
  if (docsBtn) {
    docsBtn.addEventListener('click', () => {
      showToast('Opening documentation logs...', 'fa-book');
    });
  }

  // Reboot stats trigger click
  const rebootBtn = document.getElementById('btn-reboot-mock');
  if (rebootBtn) {
    rebootBtn.addEventListener('click', () => {
      showToast('Re-indexing Discord cache API...', 'fa-rotate-right');
      fetchStats();
    });
  }

  // Privacy and Terms footer links mock
  document.getElementById('btn-privacy')?.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Privacy Policy: No user audio logs are recorded.', 'fa-shield-halved');
  });

  document.getElementById('btn-terms')?.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Terms of Service: Playback subject to API fair-use quotas.', 'fa-file-lines');
  });
});

/* ==========================================
   HASH ROUTING
   ========================================== */
function initRouter() {
  const handleRoute = () => {
    let hash = window.location.hash || '#/home';
    
    // Clean hash formatting
    if (hash === '#') hash = '#/home';
    const pageId = hash.replace('#/', '');

    // Target section page view elements
    const views = document.querySelectorAll('.page-view');
    let pageFound = false;

    views.forEach(view => {
      if (view.id === `page-${pageId}`) {
        view.classList.add('active');
        pageFound = true;
      } else {
        view.classList.remove('active');
      }
    });

    // Handle fallback if page ID is invalid
    if (!pageFound) {
      window.location.hash = '#/home';
      return;
    }

    // Set active link in header navbar navigation list
    document.querySelectorAll('.nav-link, .nav-actions a').forEach(link => {
      if (link.getAttribute('data-page') === pageId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Reset window scrolling position
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  window.addEventListener('hashchange', handleRoute);
  window.addEventListener('load', handleRoute);
}

/* ==========================================
   FLOATING CANVAS PARTICLES
   ========================================== */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particlesArray = [];

  // Handle canvas sizing
  const setCanvasSize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  setCanvasSize();
  window.addEventListener('resize', setCanvasSize);

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 1;
      this.speedX = Math.random() * 0.4 - 0.2;
      this.speedY = Math.random() * 0.4 - 0.2;
      // Drifting cyan blue colors matching color system
      this.color = Math.random() > 0.5 ? 'rgba(59, 130, 246, 0.45)' : 'rgba(96, 165, 250, 0.35)';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      // Handle borders wrap around
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
      if (this.y < 0) this.y = canvas.height;
      if (this.y > canvas.height) this.y = 0;
    }

    draw() {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Populate particles array
  const init = () => {
    particlesArray = [];
    const count = Math.min(Math.floor(window.innerWidth / 15), 80);
    for (let i = 0; i < count; i++) {
      particlesArray.push(new Particle());
    }
  };
  init();
  window.addEventListener('resize', init);

  // Animation cycle
  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particlesArray.length; i++) {
      particlesArray[i].update();
      particlesArray[i].draw();
    }
    requestAnimationFrame(animate);
  };
  animate();
}

/* ==========================================
   REAL-TIME STATISTICS FETCH & COUNTER MOCK
   ========================================== */
async function fetchStats() {
  try {
    const res = await fetch('/api/stats');
    if (!res.ok) throw new Error('API server unreachable');
    
    const data = await res.json();
    if (!data.success) return;

    // Update real stats
    animateCounter('stat-servers', currentStats.guildCount, data.guildCount);
    animateCounter('stat-users', currentStats.userCount, data.userCount);
    animateCounter('stat-connections', currentStats.activeVoiceConnections, data.activeVoiceConnections);
    animateCounter('stat-commands', currentStats.totalCommands, data.totalCommands);
    
    // Latency latency displays
    const latencyEl = document.getElementById('stat-ping');
    if (latencyEl) {
      latencyEl.innerText = `${data.ping} ms`;
    }

    // Uptime text update
    const uptimeEl = document.getElementById('stat-uptime');
    if (uptimeEl) {
      uptimeEl.innerText = data.uptime;
    }

    // Cache current stats state for next transition animation
    currentStats.guildCount = data.guildCount;
    currentStats.userCount = data.userCount;
    currentStats.activeVoiceConnections = data.activeVoiceConnections;
    currentStats.totalCommands = data.totalCommands;
    currentStats.ping = data.ping;

    // Set System Status Indicators
    updateStatusIndicators(data.status);

  } catch (err) {
    console.warn("Using simulation statistics endpoint offline fallback...", err);
    // Fallback simulation in case API gets rate-limited by Discord or backend is restarted
    const serversVal = 55;
    const usersVal = 358139;
    const voiceVal = Math.floor(Math.random() * 4) + 12;
    const commandsVal = 48;
    
    animateCounter('stat-servers', currentStats.guildCount, serversVal);
    animateCounter('stat-users', currentStats.userCount, usersVal);
    animateCounter('stat-connections', currentStats.activeVoiceConnections, voiceVal);
    animateCounter('stat-commands', currentStats.totalCommands, commandsVal);

    document.getElementById('stat-ping').innerText = `${Math.floor(Math.random() * 8) + 20} ms`;
    
    // Simulate uptime
    const startDelta = Date.now() - 172800000; // 2 days ago
    let seconds = Math.floor((Date.now() - startDelta) / 1000);
    let minutes = Math.floor(seconds / 60);
    seconds %= 60;
    let hours = Math.floor(minutes / 60);
    minutes %= 60;
    let days = Math.floor(hours / 24);
    hours %= 24;
    document.getElementById('stat-uptime').innerText = `${days}d ${hours}h ${minutes}m ${seconds}s`;

    currentStats.guildCount = serversVal;
    currentStats.userCount = usersVal;
    currentStats.activeVoiceConnections = voiceVal;
    currentStats.totalCommands = commandsVal;
  }
}

// Numerical roll animation helper
function animateCounter(elementId, startVal, endVal) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (startVal === endVal) {
    el.innerText = formatNumber(endVal);
    return;
  }

  const duration = 1200; // ms duration
  const startTime = performance.now();

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-out cubic curve
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const value = Math.floor(startVal + (endVal - startVal) * easeProgress);
    
    el.innerText = formatNumber(value);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
}

// Formats big values with commas
function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// System Health indicators manager
function updateStatusIndicators(statusObj) {
  const mapIndicator = (key, indicatorId) => {
    const el = document.getElementById(indicatorId);
    if (!el) return;
    
    const indicatorDot = el.querySelector('.status-indicator');
    const statusValText = el.querySelector('.status-value');
    
    if (!indicatorDot || !statusValText) return;

    // Reset styles
    indicatorDot.className = 'status-indicator';
    
    const val = statusObj[key] || "online";
    if (val === 'online') {
      indicatorDot.classList.add('online');
      statusValText.innerText = 'Operational';
    } else if (val === 'degraded') {
      indicatorDot.classList.add('degraded');
      statusValText.innerText = 'Degraded';
    } else {
      indicatorDot.classList.add('offline');
      statusValText.innerText = 'Outage';
    }
  };

  mapIndicator('bot', 'status-bot');
  mapIndicator('api', 'status-api');
  mapIndicator('database', 'status-db');
  mapIndicator('lavalink', 'status-lavalink');
  mapIndicator('website', 'status-website');
  mapIndicator('gateway', 'status-gateway');
}

// Performance charts simulated update
function updatePerformanceMetrics() {
  // Fluctuating values
  const cpuVal = Math.floor(Math.random() * 12) + 6; // 6%-18%
  const ramVal = Math.floor(Math.random() * 14) + 148; // 148MB-162MB
  const netVal = Math.floor(Math.random() * 6) + 12; // 12ms-18ms
  const resVal = Math.floor(Math.random() * 4) + 8; // 8ms-12ms

  // Update DOM & Width fills
  updateBar('perf-cpu-text', 'perf-cpu-fill', cpuVal, '%', (cpuVal / 100) * 100);
  updateBar('perf-ram-text', 'perf-ram-fill', ramVal, ' MB', (ramVal / 512) * 100);
  updateBar('perf-net-text', 'perf-net-fill', netVal, ' ms', (netVal / 60) * 100);
  updateBar('perf-res-text', 'perf-res-fill', resVal, ' ms', (resVal / 40) * 100);
}

function updateBar(textId, fillId, val, suffix, fillPercent) {
  const textEl = document.getElementById(textId);
  const fillEl = document.getElementById(fillId);
  if (textEl) textEl.innerText = `${val}${suffix}`;
  if (fillEl) fillEl.style.width = `${Math.min(fillPercent, 100)}%`;
}

/* ==========================================
   COMMAND DIRECTORY SEARCH & RENDER
   ========================================== */
function renderCommands(categoryFilter, searchFilter = '') {
  const container = document.getElementById('commands-list-container');
  if (!container) return;

  container.innerHTML = '';

  // Filter db lists
  const filtered = COMMAND_DATABASE.filter(cmd => {
    const matchesCat = (categoryFilter === 'all' || cmd.cat === categoryFilter);
    const matchesSearch = cmd.name.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          cmd.desc.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="glass-panel" style="text-align: center; color: var(--text-muted); padding: 40px;">
        <i class="fa-solid fa-face-frown" style="font-size: 2.5rem; margin-bottom: 15px; color: var(--border);"></i>
        <p>No matching commands found. Try searching for something else.</p>
      </div>
    `;
    return;
  }

  // Render cards
  filtered.forEach(cmd => {
    const card = document.createElement('div');
    card.className = 'command-card';
    card.innerHTML = `
      <div class="command-header">
        <span class="command-name">/${cmd.name}</span>
        <span class="command-badge">${cmd.cat}</span>
      </div>
      <p class="command-desc">${cmd.desc}</p>
      <div class="command-syntax-wrapper">${cmd.syntax}</div>
    `;
    container.appendChild(card);
  });
}

function initCommandsSearch() {
  const searchInput = document.getElementById('command-search');
  const catButtons = document.querySelectorAll('.cat-btn');

  let activeCat = 'all';
  let activeSearch = '';

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      activeSearch = e.target.value;
      renderCommands(activeCat, activeSearch);
    });
  }

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active states
      catButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      activeCat = btn.getAttribute('data-cat');
      renderCommands(activeCat, activeSearch);
    });
  });
}

/* ==========================================
   LOGIN PORTAL SIMULATION & PREMIUM CONFIGS
   ========================================== */
function initLoginMock() {
  const loginBtn = document.getElementById('btn-discord-login');
  const navLoginBtn = document.getElementById('nav-login-btn');
  const loginForm = document.getElementById('login-form-container');
  const profilePanel = document.getElementById('login-profile-panel');
  const logoutBtn = document.getElementById('btn-logout');

  // Trigger Mock Login State
  const executeLogin = () => {
    showToast('Connecting authorization keys...', 'fa-brands fa-discord');
    
    setTimeout(() => {
      loginForm.classList.add('hidden');
      profilePanel.classList.remove('hidden');
      navLoginBtn.innerHTML = `<img src="https://cdn.discordapp.com/attachments/1518862394472927372/1521716948633653339/file_00000000668071fd99d45397067b3e97.png?ex=6a4fbc18&is=6a4e6a98&hm=f3e73bf6cf7beb5a444d6a365f86002f967d4c5eb7d240b84e307e9d2fd2109e&" style="width:20px;height:20px;border-radius:50%;"> Profile`;
      showToast('Logged in as DevCommander#1337', 'fa-circle-check');
    }, 1000);
  };

  const executeLogout = () => {
    showToast('Clearing session credentials...', 'fa-right-from-bracket');
    
    setTimeout(() => {
      profilePanel.classList.add('hidden');
      loginForm.classList.remove('hidden');
      navLoginBtn.innerHTML = `<i class="fa-solid fa-right-to-bracket"></i> Login`;
    }, 800);
  };

  if (loginBtn) loginBtn.addEventListener('click', executeLogin);
  if (logoutBtn) logoutBtn.addEventListener('click', executeLogout);

  // Vol Slider Label Output update
  const slider = document.getElementById('config-vol');
  const sliderText = document.getElementById('vol-slider-val');
  if (slider && sliderText) {
    slider.addEventListener('input', (e) => {
      sliderText.innerText = `${e.target.value}%`;
    });
  }

  // Save configurations button click
  const saveBtn = document.getElementById('btn-save-settings');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      showToast('Configurations saved successfully!', 'fa-cloud-arrow-up');
    });
  }

  // Bind premium plans checkout simulation
  document.querySelectorAll('.btn-buy').forEach(btn => {
    btn.addEventListener('click', () => {
      const planName = btn.getAttribute('data-plan');
      showToast(`Redirecting checkout page for ${planName} Plan...`, 'fa-gem');
    });
  });
}

/* ==========================================
   TOAST NOTIFICATION ENGINE
   ========================================== */
function showToast(message, iconClass = 'fa-bell') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <i class="fa-solid ${iconClass}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Remove toast from DOM after complete fadeout animation finishes
  setTimeout(() => {
    toast.remove();
  }, 3100);
}
