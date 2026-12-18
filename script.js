const cookieOrders = [
    [0, 1, 4, 14, 16]
];

const GAME_DURATION = 20; 
var cardIndex = 0;
var numLives = 3;
var score = 0;
const cookieSizes = [0.75, 0.85, 0.95, 1.05, 1.15];
var cardCounter = {
    'card1': 0,
    'card2': 0
};

let timerId;

function startTimer() {
  clearInterval(timerId);                      
  const endTime = Date.now() + GAME_DURATION * 1000;
  const display = document.getElementById('time-left');
  display.textContent = GAME_DURATION;

  timerId = setInterval(() => {
    const secondsLeft = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    display.textContent = secondsLeft;

    if (secondsLeft === 0) endGame();
  }, 200);
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) 
    {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function replaceTray(cardId) {
    card = document.getElementById(cardId);
  return new Promise(resolve => {
    if (cardId === 'card1') {
        card.classList.add('leaving-left');
    }
    else {
        card.classList.add('leaving-right');
    }
    card.addEventListener('animationend', () => {
      generateCookies(cardId);       // swap while it's off screen
      if (cardId === 'card1') {
        card.classList.remove('leaving-left');
      card.classList.add('entering-left');
      }
      else {
        card.classList.remove('leaving-right');
        card.classList.add('entering-right');
      }

      card.addEventListener('animationend', () => {
        card.classList.remove('entering-left');
        card.classList.remove('entering-right');
        resolve();
      }, { once: true });
    }, { once: true });
  });
}

function generateCookies(cardId) {
    cardCounter[cardId] = 0;
    document.querySelectorAll(`#${cardId}`).forEach(card => {
        card.innerHTML = '';
        const shuffledSizes = shuffle(cookieSizes);
        const shuffledOrder = shuffle(cookieOrders[cardIndex]);
        for (let i = 0; i < 5; i++) {
            const cookieButton = document.createElement('button');
            cookieButton.className = 'cookie';
            cookieButton.dataset.id = shuffledOrder[i];
            const img = document.createElement('img');
            img.src = `cookies/${shuffledOrder[i] + 1}.svg`;
            img.alt = `Cookie ${shuffledOrder[i]}`;
            cookieButton.id = `cookie-${shuffledOrder[i]}`;
            cookieButton.append(img);
            cookieButton.onclick = () => checkAnswer(cookieButton);
            cookieButton.style.scale = shuffledSizes[i];
            cookieButton.style.rotate = `${Math.floor(Math.random() * 360)}deg`;            
            card.append(cookieButton);
        }
    });
    if (cardIndex >= cookieOrders.length - 1) {
        var currentOrder = cookieOrders[cardIndex];
        do {
            shuffle(cookieOrders);
        } while (cookieOrders[0][0] == currentOrder[0])
        cardIndex = 0;
    }
    else {
        cardIndex++;
    }
}

function generateCookieOrder() {
    for (let i = 0; i < 20; i++) {
        var cookieOrder = [];
        for (let j = 0; j < 5; j++) {
            cookieOrder.push((cookieOrders[cookieOrders.length - 1][j] + 1) > 20 ? 0 : cookieOrders[cookieOrders.length - 1][j] + 1);
        }
        cookieOrders.push(cookieOrder);
    }
    shuffle(cookieOrders);
}

function checkAnswer(clickedButton) {
    const card = clickedButton.closest('.card');
    const clickedCookieIndex = clickedButton.dataset.id;
    const clickedCardId = card.id;
    const otherCardId = clickedCardId === 'card1' ? 'card2' : 'card1';
    const otherCardCookies = [];
    document.querySelectorAll(`#${otherCardId} .cookie`).forEach(cookie => {
        otherCardCookies.push(cookie.dataset.id);
    });
    if (otherCardCookies.includes(clickedCookieIndex)) {
        cardCounter[clickedCardId]++;
        if (cardCounter[clickedCardId] === 2) {
            replaceTray(clickedCardId);
        }
        else {
            replaceTray(otherCardId);
        }
        score++;
        document.getElementById("score").textContent = score;
    }
    else
    {
        numLives--;
        document.getElementById("lives-count").textContent = numLives;
        replaceTray(clickedCardId);
        if (numLives === 0) {
            endGame();
        }
    }
}

function startGame() {
    score = 0;
    numLives = 3;
    document.getElementById("score").textContent = score;
    document.getElementById("lives-count").textContent = numLives;
    document.querySelectorAll('.cookie').forEach(c => c.disabled = false);
    generateCookieOrder();
    generateCookies("card1");
    generateCookies("card2");
    document.getElementById('start-screen').hidden = true;
    document.getElementById('end-screen').hidden = true;
    startTimer();
}

function endGame() {
    clearInterval(timerId);
    document.getElementById("score").textContent = score;  
    document.querySelectorAll('.cookie').forEach(c => c.disabled = true);
    document.getElementById('end-title').textContent = (numLives === 0) ? 'Game over!' : "Time's up!";
    document.getElementById('final-score').textContent = score;
    document.getElementById('end-screen').hidden = false;
}

generateCookieOrder();
generateCookies("card1");
generateCookies("card2");
console.log(cookieOrders);
