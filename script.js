// Wait until the HTML is fully loaded
document.addEventListener("DOMContentLoaded", () => {

  // Game variables
  let coins = 0;
  let energy = 500;
  let maxEnergy = 500;
  let tapValue = 1;
  let refillTime = 700000; // 700 seconds in milliseconds
  let purchasedMines = [];
  let activeMinerCount = 0;
  let refillTimeout = null;
  let refillInterval = null;
  
  // New mechanics variables
  let passiveIncomePerSecond = 0;
  let criticalChance = 0.05; // 5% base

  // Mines data - now includes auto-mine properties
  const mines = [
    { cost: 500, value: 2, autoTap: 0.2, img: "mine1.png", passive: 0.5 },
    { cost: 1500, value: 4, autoTap: 0.5, img: "mine2.png", passive: 1.5 },
    { cost: 2500, value: 6, autoTap: 1, img: "mine3.png", passive: 3 },
    { cost: 4000, value: 8, autoTap: 2, img: "mine4.png", passive: 5 },
    { cost: 6000, value: 10, autoTap: 3, img: "mine5.png", passive: 8 },
    { cost: 8000, value: 15, autoTap: 5, img: "mine6.png", passive: 12 },
    { cost: 10000, value: 20, autoTap: 8, img: "mine7.png", passive: 18 },
    { cost: 15000, value: 25, autoTap: 12, img: "mine8.png", passive: 25 }
  ];

  // DOM elements
  const coinsEl = document.getElementById("coins");
  const energyEl = document.getElementById("energy");
  const energyFill = document.getElementById("energyFill");
  const tapValueEl = document.getElementById("tapValue");
  const tapCharacter = document.getElementById("tapCharacter");
  const tapSound = document.getElementById("tapSound");
  const refillTimer = document.getElementById("refillTimer");
  const timerText = document.getElementById("timerText");
  const minerCountEl = document.getElementById("minerCount");
  const passiveIncomeEl = document.getElementById("passiveIncome");
  const criticalIndicator = document.getElementById("criticalIndicator");
  const coinsHudEl = document.querySelector(".coins");

  // Update UI function
  function updateUI() {
    coinsEl.textContent = coins.toLocaleString();
    energyEl.textContent = energy;
    tapValueEl.textContent = tapValue;
    energyFill.style.width = (energy / maxEnergy) * 100 + "%";
    minerCountEl.textContent = activeMinerCount;
    passiveIncomeEl.textContent = passiveIncomePerSecond.toFixed(1);
  }

  // Format time as MM:SS
  function formatTime(milliseconds) {
    const totalSeconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  // Start refill timer
  function startRefillTimer() {
    refillTimer.style.display = "block";
    let timeLeft = refillTime;

    // Update timer display every 100ms for smooth countdown
    refillInterval = setInterval(() => {
      timeLeft -= 100;
      timerText.textContent = formatTime(timeLeft);

      if (timeLeft <= 0) {
        clearInterval(refillInterval);
        energy = maxEnergy;
        updateUI();
        refillTimer.style.display = "none";
      }
    }, 100);
  }

  // Create particle burst effect
  function createParticles(e, count = 8) {
    const colors = ['#ffd700', '#ffed4e', '#ff6b6b', '#00d4ff'];
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("div");
      particle.className = "particle";
      const angle = (i / count) * Math.PI * 2;
      const distance = 60;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;
      particle.style.left = e.pageX + "px";
      particle.style.top = e.pageY + "px";
      particle.style.background = colors[Math.floor(Math.random() * colors.length)];
      particle.style.setProperty('--tx', tx + 'px');
      particle.style.setProperty('--ty', ty + 'px');
      document.body.appendChild(particle);
      setTimeout(() => particle.remove(), 1000);
    }
  }

  // Screen shake effect
  function screenShake(intensity = 5, duration = 200) {
    let start = Date.now();
    const app = document.querySelector('.app');
    
    function shake() {
      const elapsed = Date.now() - start;
      if (elapsed > duration) {
        app.style.transform = '';
        return;
      }
      
      const x = (Math.random() - 0.5) * intensity;
      const y = (Math.random() - 0.5) * intensity;
      app.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(shake);
    }
    
    shake();
  }

  // Check for critical hit
  function checkCriticalHit() {
    return Math.random() < criticalChance;
  }

  // Tap character click
  tapCharacter.addEventListener("click", (e) => {
    if (energy <= 0) return;

    // Calculate tap damage with bonuses
    let damage = tapValue;
    let isCritical = checkCriticalHit();
    
    if (isCritical) {
      damage *= 2;
      criticalIndicator.style.display = "inline";
      setTimeout(() => {
        criticalIndicator.style.display = "none";
      }, 300);
      screenShake(8, 150);
      createParticles(e, 12);
    } else {
      createParticles(e, 6);
    }

    coins += damage;
    energy--;
    updateUI();

    createFloatingCoin(e, damage, isCritical);

    // Pulse coins in HUD
    coinsHudEl.classList.add('pulse');
    setTimeout(() => coinsHudEl.classList.remove('pulse'), 500);

    // Play sound - clone for rapid fire effect
    if (tapSound) {
      const sound = tapSound.cloneNode();
      sound.currentTime = 0;
      sound.volume = 0.3; // Lower volume since multiple will play
      sound.play().catch(() => {});
    }

    // Vibration
    if (navigator.vibrate) {
      navigator.vibrate(isCritical ? [20, 10, 20] : 10);
    }

    // Energy refill after depletion
    if (energy === 0) {
      startRefillTimer();
    }
  });

  // Floating coin animation with combo/critical visuals
  function createFloatingCoin(e, amount, isCritical = false) {
    const coin = document.createElement("div");
    coin.className = isCritical ? "floating-coin critical" : "floating-coin";
    coin.innerText = (isCritical ? "⚡" : "+") + amount;
    coin.style.left = e.pageX + "px";
    coin.style.top = e.pageY + "px";
    document.body.appendChild(coin);
    setTimeout(() => coin.remove(), isCritical ? 1000 : 800);
  }

  // Show page function
  window.showPage = function(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");
  }

  // Calculate passive income
  function calculatePassiveIncome() {
    return purchasedMines.reduce((total, index) => {
      return total + mines[index].passive;
    }, 0);
  }

  // Auto miners generate coins
  function startAutoMiners() {
    setInterval(() => {
      if (activeMinerCount > 0) {
        let incomeThisSecond = 0;
        purchasedMines.forEach(index => {
          incomeThisSecond += mines[index].passive;
        });
        
        if (incomeThisSecond > 0) {
          coins += incomeThisSecond;
          updateUI();
          
          // Optional: Show passive income gained
          const el = passiveIncomeEl;
          el.style.color = '#00ff99';
          setTimeout(() => {
            el.style.color = 'inherit';
          }, 100);
        }
      }
    }, 1000);
  }

  // Load mine shop
  function loadMines() {
    const container = document.getElementById("mineContainer");
    container.innerHTML = "";

    mines.forEach((mine, index) => {
      const owned = purchasedMines.includes(index);

      const card = document.createElement("div");
      card.className = "mine-card";

      card.innerHTML = `
        <img src="${mine.img}">
        <div><strong>Cost: ${mine.cost.toLocaleString()}</strong></div>
        <div>+${mine.value} per tap</div>
        <div style="font-size: 12px; color: #00ff99; margin: 5px 0;">💰 ${mine.passive}/s passive</div>
        <button ${owned ? "disabled" : ""}>
          ${owned ? "CLAIMED ✓" : "BUY"}
        </button>
      `;

      const button = card.querySelector("button");

      if (!owned) {
        button.onclick = () => {
          if (coins >= mine.cost) {
            coins -= mine.cost;
            tapValue += mine.value;
            purchasedMines.push(index);
            activeMinerCount++;
            passiveIncomePerSecond = calculatePassiveIncome();
            updateUI();
            loadMines();
          } else {
            alert("Not enough coins!");
          }
        };
      }

      container.appendChild(card);
    });
  }

  // Initialize UI
  updateUI();
  loadMines();
  startAutoMiners();
  passiveIncomePerSecond = calculatePassiveIncome();

});