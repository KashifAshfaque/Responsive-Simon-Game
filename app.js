// ================== GLOBAL STATE ==================
let gameSeq = [];
let userSeq = [];

const btns = ["yellow", "red", "green", "purple"];

let started = false;       // game abhi chal raha hai ya nahi
let level = 0;
let inputLocked = false;   // 👈 auto-restart bug rokne ke liye (mobile + desktop)


// ================== DOM ELEMENTS ==================
const h2 = document.querySelector("h2");
const allBtns = document.querySelectorAll(".btn");
const virtualKeyBtn = document.querySelector("#virtualKey");


// ================== INITIAL UI STATE ==================

// start text + blink (sirf first load pe)
h2.innerText = "Press Any Key Or Tap Button To Start";
h2.classList.add("blink");

// buttons blur + disabled (jab tak game start na ho)
allBtns.forEach((btn) => {
  btn.classList.add("blur");
});

// mobile button ka initial text
if (virtualKeyBtn) {
  virtualKeyBtn.textContent = "Tap To Start";
}



// ================== HELPERS ==================

// UI + state reset after game over
function resetGameState() {
  started = false;
  level = 0;
  gameSeq = [];
  userSeq = [];

  // buttons fir se blur
  allBtns.forEach((btn) => {
    btn.classList.remove("active");
    btn.classList.add("blur");
  });

  // start / restart button normal (blur off)
  if (virtualKeyBtn) {
    virtualKeyBtn.classList.remove("blur-btn");
  }
}



// ================== START GAME ==================

function startGame() {
  // agar lock hai (game over ke turant baad) ya already chal raha hai, to ignore
  if (inputLocked || started) return;

  console.log("Game Started");

  started = true;
  level = 0;
  gameSeq = [];
  userSeq = [];

  // blur hatao, buttons active karo
  allBtns.forEach((btn) => {
    btn.classList.remove("blur");
    btn.classList.add("active");
  });

  // blink band karo (sirf pehla start)
  h2.classList.remove("blink");

  // mobile start/restart button ko blur (disable) kar do jab game chal raha ho
  if (virtualKeyBtn) {
    virtualKeyBtn.classList.add("blur-btn");
  }

  // first level
  levelUp();
}



// ================== START TRIGGERS ==================

// Laptop / desktop -> keyboard
document.addEventListener("keypress", () => {
  if (inputLocked) return;  // game over transition ke time pe ignore
  startGame();
});

// Mobile / tablet -> onscreen button
if (virtualKeyBtn) {
  virtualKeyBtn.addEventListener("click", () => {
    startGame();
  });
}



// ================== GAME LOGIC ==================

function gameFlash(btn) {
  btn.classList.add("flash");
  setTimeout(() => {
    btn.classList.remove("flash");
  }, 250);
}

function userFlash(btn) {
  btn.classList.add("userflash");
  setTimeout(() => {
    btn.classList.remove("userflash");
  }, 250);
}

function levelUp() {
  userSeq = [];
  level++;
  h2.innerText = `Level ${level}`;

  // random button flash
  const randIdx = Math.floor(Math.random() * 4);
  const randColor = btns[randIdx];
  const randBtn = document.querySelector(`.${randColor}`);

  gameSeq.push(randColor);
  console.log("gameSeq:", gameSeq);

  gameFlash(randBtn);
}

function checkAns(idx) {
  if (userSeq[idx] === gameSeq[idx]) {
    if (userSeq.length === gameSeq.length) {
      setTimeout(levelUp, 1000);
    }
  } else {
    // ❌ Galat answer -> GAME OVER

    inputLocked = true; // 👈 yahin se 0.4s ke liye saare start events block

    const finalScore = level;

    h2.innerHTML = `game over your score was <b>${finalScore}</b> <br> Press Restart To Play Again.`;

    document.body.style.backgroundColor = "red";
    setTimeout(() => {
      document.body.style.backgroundColor = "white";
    }, 150);

    // mobile button = Restart + visible + normal (no blur)
    if (virtualKeyBtn) {
      virtualKeyBtn.classList.remove("blur-btn");
      virtualKeyBtn.textContent = "Restart";
      virtualKeyBtn.style.display = "inline-block";
    }

    // state + UI reset
    resetGameState();

    // 👇 400ms tak koi bhi key / tap se startGame() nahi chalega (ghost tap fix)
    setTimeout(() => {
      inputLocked = false;
    }, 400);
  }
}

function btnPress() {
  const btn = this;

  // agar blur state me hai to click ignore
  if (btn.classList.contains("blur")) return;

  userFlash(btn);

  const userColor = btn.getAttribute("id");
  userSeq.push(userColor);

  checkAns(userSeq.length - 1);
}

// buttons par click listener (tumhara original jaisa)
for (let btn of allBtns) {
  btn.addEventListener("click", btnPress);
}
