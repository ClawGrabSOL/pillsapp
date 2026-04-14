/* =============================================
   pills.fm — App Logic
   ============================================= */

// ── State ────────────────────────────────────

const state = {
  walletConnected: false,
  walletAddress: null,
  walletType: null,
  platforms: { x: false, ig: false, tt: false, tg: false },
  percents:  { x: 10,   ig: 10,   tt: 10,   tg: 10 },
  ownership: 50,
};

// ── Phantom Wallet ────────────────────────────

async function connectPhantom() {
  closeModal('walletModal');

  // Check if Phantom is installed
  const provider = window.phantom?.solana || window.solana;

  if (!provider || !provider.isPhantom) {
    showToast('Phantom not found — opening install page…');
    window.open('https://phantom.app/', '_blank');
    return;
  }

  try {
    showToast('Connecting to Phantom…');
    const response = await provider.connect();
    const address = response.publicKey.toString();
    handleWalletConnected(address, 'Phantom');
  } catch (err) {
    if (err.code === 4001) {
      showToast('Connection rejected by user.');
    } else {
      showToast('Connection failed: ' + (err.message || 'Unknown error'));
    }
  }
}

async function connectSolflare() {
  closeModal('walletModal');

  const provider = window.solflare;

  if (!provider) {
    showToast('Solflare not found — opening install page…');
    window.open('https://solflare.com/', '_blank');
    return;
  }

  try {
    showToast('Connecting to Solflare…');
    await provider.connect();
    const address = provider.publicKey.toString();
    handleWalletConnected(address, 'Solflare');
  } catch (err) {
    showToast('Connection failed: ' + (err.message || 'Unknown error'));
  }
}

function showComingSoon() {
  showToast('Backpack support coming soon!');
}

function handleWalletConnected(address, walletName) {
  state.walletConnected = true;
  state.walletAddress = address;
  state.walletType = walletName;

  // Update UI
  const short = address.slice(0, 4) + '...' + address.slice(-4);
  document.getElementById('walletAddress').textContent = `Connected: ${short} (${walletName})`;
  document.getElementById('walletStatus').style.display = 'block';

  // Update connect button
  const btn = document.getElementById('connectWalletBtn');
  btn.textContent = '✓ ' + short;
  btn.style.background = 'rgba(61,219,98,0.15)';
  btn.style.color = '#3ddb62';
  btn.style.border = '1px solid rgba(61,219,98,0.4)';

  // Update launch button
  const launchBtn = document.getElementById('launchBtn');
  launchBtn.classList.add('wallet-connected');
  document.getElementById('launchBtnText').textContent = 'Launch Project →';

  showToast(`🎉 ${walletName} connected!`);
}

function disconnectWallet() {
  state.walletConnected = false;
  state.walletAddress = null;

  const provider = window.phantom?.solana || window.solana || window.solflare;
  if (provider?.disconnect) provider.disconnect().catch(() => {});

  document.getElementById('walletStatus').style.display = 'none';

  const btn = document.getElementById('connectWalletBtn');
  btn.innerHTML = '<span>Connect Wallet</span>';
  btn.style.background = '';
  btn.style.color = '';
  btn.style.border = '';

  const launchBtn = document.getElementById('launchBtn');
  launchBtn.classList.remove('wallet-connected');
  document.getElementById('launchBtnText').textContent = 'Connect Wallet to Launch';

  showToast('Wallet disconnected');
}

// ── Fee Sharing ───────────────────────────────

function toggleFeeSharing() {
  const checked = document.getElementById('feeSharingToggle').checked;
  const panel = document.getElementById('feeSharingPanel');
  panel.style.display = checked ? 'block' : 'none';
}

function togglePlatform(platform, enabled) {
  state.platforms[platform] = enabled;

  const card = document.getElementById('platform-' + platform);
  const fields = document.getElementById('fields-' + platform);

  if (enabled) {
    card.classList.add('active');
    fields.style.display = 'flex';
  } else {
    card.classList.remove('active');
    fields.style.display = 'none';
  }

  updateFeeSummary();
}

function updatePercent(platform, value) {
  state.percents[platform] = parseInt(value);
  document.getElementById('pct-' + platform).textContent = value + '%';
  updateFeeSummary();
}

function updateFeeSummary() {
  let total = 0;
  const platforms = ['x', 'ig', 'tt', 'tg'];

  platforms.forEach(p => {
    if (state.platforms[p]) {
      total += state.percents[p];
    }
  });

  // Cap at 100
  if (total > 100) total = 100;

  const remaining = 100 - total;

  document.getElementById('totalFeeShared').textContent = total + '%';
  document.getElementById('feeRemaining').textContent = remaining + '%';
  document.getElementById('feeBar').style.width = total + '%';
}

// ── Ownership ─────────────────────────────────

function setOwnership(pct, amount) {
  state.ownership = pct;
  document.getElementById('ownershipAmt').value = amount.toLocaleString();

  // Update active button
  document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
  event.currentTarget.classList.add('active');
}

function updateOwnership(value) {
  document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
}

// ── Image Preview ─────────────────────────────

function previewImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = document.getElementById('previewImg');
    const placeholder = document.getElementById('uploadPlaceholder');
    img.src = e.target.result;
    img.style.display = 'block';
    placeholder.style.display = 'none';
  };
  reader.readAsDataURL(file);
}

// ── Launch ────────────────────────────────────

function handleLaunch() {
  if (!state.walletConnected) {
    // Show wallet modal
    document.getElementById('walletModal').style.display = 'flex';
    return;
  }

  // Validate required fields
  const name = document.getElementById('projectName').value.trim();
  const ticker = document.getElementById('projectTicker').value.trim();

  if (!name) {
    showToast('⚠️ Please enter a project name');
    document.getElementById('projectName').focus();
    return;
  }

  if (!ticker) {
    showToast('⚠️ Please enter a ticker symbol');
    document.getElementById('projectTicker').focus();
    return;
  }

  // Simulate launch
  const btn = document.getElementById('launchBtn');
  btn.disabled = true;
  document.getElementById('launchBtnText').textContent = 'Launching…';

  // Simulate TX signing delay
  setTimeout(() => {
    btn.disabled = false;
    document.getElementById('launchBtnText').textContent = 'Launch Project →';
    document.getElementById('successModal').style.display = 'flex';
  }, 2000);
}

// ── Share Functions ───────────────────────────

function shareToX() {
  const name = document.getElementById('projectName').value || 'My Project';
  const ticker = document.getElementById('projectTicker').value || 'TOKEN';
  const text = encodeURIComponent(`Just launched $${ticker} — ${name} on pills.fm 💊🚀 Trade shares now!`);
  const url = encodeURIComponent('https://pills.fm');
  window.open(`https://x.com/intent/tweet?text=${text}&url=${url}`, '_blank');
}

function shareToIG() {
  showToast('Copy the link and share it on Instagram!');
  navigator.clipboard?.writeText('https://pills.fm').catch(() => {});
}

function shareToTT() {
  showToast('Copy the link and share it on TikTok!');
  navigator.clipboard?.writeText('https://pills.fm').catch(() => {});
}

function shareToTG() {
  const name = document.getElementById('projectName').value || 'My Project';
  const ticker = document.getElementById('projectTicker').value || 'TOKEN';
  const text = encodeURIComponent(`Just launched $${ticker} — ${name} on pills.fm 💊 Trade shares now! https://pills.fm`);
  window.open(`https://t.me/share/url?url=https://pills.fm&text=${text}`, '_blank');
}

// ── Modals ────────────────────────────────────

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

function closeModalOutside(event) {
  if (event.target === event.currentTarget) {
    event.currentTarget.style.display = 'none';
  }
}

// ── Toast ─────────────────────────────────────

let toastTimeout;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ── Auto-detect existing wallet connection ────

window.addEventListener('load', async () => {
  const provider = window.phantom?.solana || window.solana;
  if (provider?.isPhantom && provider.isConnected && provider.publicKey) {
    handleWalletConnected(provider.publicKey.toString(), 'Phantom');
  }

  // Also check solflare
  if (window.solflare?.isConnected && window.solflare?.publicKey) {
    handleWalletConnected(window.solflare.publicKey.toString(), 'Solflare');
  }
});

// ── Copy CA ──────────────────────────────────

function copyCA() {
  const ca = '7P9dcGGHSg294aCJGbaxDQ4phqhq4VHg1iH7BHzspump';
  navigator.clipboard.writeText(ca).then(() => {
    showToast('✅ CA copied to clipboard!');
    const el = document.getElementById('caAddress');
    const orig = el.textContent;
    el.textContent = 'Copied!';
    el.style.color = '#fff';
    setTimeout(() => { el.textContent = orig; el.style.color = ''; }, 1500);
  }).catch(() => {
    showToast('CA: 7P9dcGGHSg294aCJGbaxDQ4phqhq4VHg1iH7BHzspump');
  });
}

// ── Keyboard shortcuts ────────────────────────

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none');
  }
});
