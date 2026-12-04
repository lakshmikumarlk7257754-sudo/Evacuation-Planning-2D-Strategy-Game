"use strict";

(() => {
  const BASE_WIDTH = 960;
  const BASE_HEIGHT = 600;
  const LEVELS = {
    1: {
      title: "The First Resonance",
      caption: "Level 1 · The First Resonance",
      accent: "#c8d58a",
      subtitle: "A quiet introduction to the four forces."
    },
    2: {
      title: "The Sunken Spire",
      caption: "Level 2 · The Sunken Spire",
      accent: "#8fc6bd",
      subtitle: "A shifting chamber beneath the old city."
    }
  };

  const menuScreen = document.querySelector("#menu-screen");
  const gameScreen = document.querySelector("#game-screen");
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const gameHeading = document.querySelector("#game-heading");
  const gameCaption = document.querySelector("#game-caption");
  const levelButtons = Array.from(document.querySelectorAll(".level-card"));
  const startButton = document.querySelector("#start-button");
  const menuButton = document.querySelector("#menu-button");

  const game = {
    screen: "menu",
    selectedLevel: 1,
    elapsed: 0,
    lastFrame: 0
  };

  function chooseLevel(level) {
    game.selectedLevel = level;

    levelButtons.forEach((button) => {
      const selected = Number(button.dataset.level) === level;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.querySelector(".level-state").textContent = selected ? "Selected" : "Select level";
    });
  }

  function startGame() {
    const level = LEVELS[game.selectedLevel];
    game.screen = "game";
    game.elapsed = 0;
    gameHeading.textContent = level.title;
    gameCaption.textContent = level.caption;
    menuScreen.hidden = true;
    gameScreen.hidden = false;
    resizeCanvas();
    startButton.blur();
  }

  function showMenu() {
    game.screen = "menu";
    gameScreen.hidden = true;
    menuScreen.hidden = false;
    document.querySelector(".level-card.is-selected").focus();
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(bounds.width * pixelRatio);
    canvas.height = Math.round(bounds.height * pixelRatio);
    context.setTransform(
      canvas.width / BASE_WIDTH,
      0,
      0,
      canvas.height / BASE_HEIGHT,
      0,
      0
    );
    render();
  }

  function update(deltaSeconds) {
    if (game.screen === "game") {
      game.elapsed += deltaSeconds;
    }
  }

  function drawBackground() {
    const gradient = context.createLinearGradient(0, 0, 0, BASE_HEIGHT);
    gradient.addColorStop(0, "#253129");
    gradient.addColorStop(1, "#101613");
    context.fillStyle = gradient;
    context.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

    const glow = context.createRadialGradient(480, 250, 20, 480, 290, 420);
    glow.addColorStop(0, "rgba(156, 176, 113, 0.16)");
    glow.addColorStop(1, "rgba(156, 176, 113, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

    context.strokeStyle = "rgba(220, 229, 194, 0.045)";
    context.lineWidth = 1;
    for (let x = 0; x <= BASE_WIDTH; x += 48) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, BASE_HEIGHT);
      context.stroke();
    }
    for (let y = 0; y <= BASE_HEIGHT; y += 48) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(BASE_WIDTH, y);
      context.stroke();
    }
  }

  function drawBoard(accent) {
    const centerX = BASE_WIDTH / 2;
    const centerY = 350;
    const tileRadius = 100;
    const positions = [
      [centerX, centerY - tileRadius],
      [centerX + tileRadius, centerY],
      [centerX, centerY + tileRadius],
      [centerX - tileRadius, centerY]
    ];
    const labels = ["NORTH", "EAST", "SOUTH", "WEST"];

    context.strokeStyle = "rgba(200, 213, 138, 0.2)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(centerX, centerY, 151, 0, Math.PI * 2);
    context.stroke();

    positions.forEach(([x, y], index) => {
      context.beginPath();
      context.rect(x - 49, y - 42, 98, 84);
      context.fillStyle = "rgba(30, 39, 32, 0.94)";
      context.fill();
      context.strokeStyle = index === 0 ? accent : "rgba(200, 213, 138, 0.35)";
      context.lineWidth = index === 0 ? 2 : 1;
      context.stroke();

      context.fillStyle = "rgba(237, 238, 222, 0.72)";
      context.font = "600 12px sans-serif";
      context.textAlign = "center";
      context.fillText(labels[index], x, y + 5);
    });

    const pulse = 0.72 + Math.sin(game.elapsed * 2.2) * 0.08;
    context.save();
    context.translate(centerX, centerY - 5);
    context.shadowColor = accent;
    context.shadowBlur = 26 * pulse;
    context.fillStyle = "#d9e7ad";
    context.beginPath();
    context.moveTo(0, -104);
    context.lineTo(34, -42);
    context.lineTo(27, 38);
    context.lineTo(0, 49);
    context.lineTo(-27, 38);
    context.lineTo(-34, -42);
    context.closePath();
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "rgba(70, 88, 59, 0.82)";
    context.beginPath();
    context.moveTo(0, -104);
    context.lineTo(0, 49);
    context.lineTo(27, 38);
    context.lineTo(34, -42);
    context.closePath();
    context.fill();
    context.restore();
  }

  function render() {
    if (!context || !canvas.width || !canvas.height) return;

    const level = LEVELS[game.selectedLevel];
    drawBackground();
    drawBoard(level.accent);

    context.textAlign = "center";
    context.fillStyle = "#f0eee3";
    context.font = "600 25px sans-serif";
    context.fillText(level.title, BASE_WIDTH / 2, 88);
    context.fillStyle = "rgba(228, 231, 211, 0.68)";
    context.font = "16px sans-serif";
    context.fillText(level.subtitle, BASE_WIDTH / 2, 119);
    context.fillStyle = "rgba(228, 231, 211, 0.52)";
    context.font = "13px sans-serif";
    context.fillText("The four forces await your next move", BASE_WIDTH / 2, 545);
  }

  function frame(timestamp) {
    const deltaSeconds = game.lastFrame
      ? Math.min((timestamp - game.lastFrame) / 1000, 0.05)
      : 0;
    game.lastFrame = timestamp;
    update(deltaSeconds);
    if (game.screen === "game") render();
    window.requestAnimationFrame(frame);
  }

  levelButtons.forEach((button) => {
    button.addEventListener("click", () => chooseLevel(Number(button.dataset.level)));
  });
  startButton.addEventListener("click", startGame);
  menuButton.addEventListener("click", showMenu);
  window.addEventListener("resize", resizeCanvas);

  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeCanvas).observe(canvas);
  }

  chooseLevel(1);
  window.requestAnimationFrame(frame);
})();
