"use strict";

const canvas = document.getElementById("hangmanCanvas");
const ctx = canvas.getContext("2d");

const wrongCountEl = document.getElementById("wrongCount");
const hintText = document.getElementById("hintText");
const wordBox = document.getElementById("wordBox");
const lettersArea = document.getElementById("lettersArea");
const guessForm = document.getElementById("guessForm");
const letterInput = document.getElementById("letterInput");
const guessBtn = document.getElementById("guessBtn");
const playAgainBtn = document.getElementById("playAgainBtn");
const resultBox = document.getElementById("resultBox");

let wordList = [];

function upperLetter(value) {
	const v = (value || "").trim().toUpperCase();
	if (!/^[A-Z]$/.test(v)) return "";
	return v;
}

function showFade() {
	document.querySelectorAll(".fade").forEach((el) => el.classList.add("show"));
}

function clearResult() {
	resultBox.className = "result fade show";
	resultBox.textContent = "";
}

function setResult(text, type) {
	resultBox.className = "result fade show";
	resultBox.textContent = text;
	if (type === "win") resultBox.classList.add("win");
	if (type === "lose") resultBox.classList.add("lose");
}

function buildSlots(display) {
	wordBox.innerHTML = "";
	display.forEach((ch) => {
		const d = document.createElement("div");
		d.className = "slot";
		d.textContent = ch;
		wordBox.appendChild(d);
	});
}

function buildLetters(onPick) {
	lettersArea.innerHTML = "";
	"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((ch) => {
		const b = document.createElement("button");
		b.type = "button";
		b.className = "letterBtn";
		b.textContent = ch;
		b.addEventListener("click", () => onPick(ch, b));
		lettersArea.appendChild(b);
	});
}

function drawBase() {
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.lineWidth = 6;
	ctx.lineCap = "round";
	ctx.strokeStyle = "rgba(232,238,252,0.85)";

	ctx.beginPath();
	ctx.moveTo(60, 320);
	ctx.lineTo(240, 320);
	ctx.stroke();

	ctx.beginPath();
	ctx.moveTo(110, 320);
	ctx.lineTo(110, 60);
	ctx.lineTo(280, 60);
	ctx.lineTo(280, 95);
	ctx.stroke();
}

function drawStage(stage) {
	drawBase();

	if (stage >= 1) {
		ctx.beginPath();
		ctx.arc(280, 120, 20, 0, Math.PI * 2);
		ctx.stroke();
	}

	if (stage >= 2) {
		ctx.beginPath();
		ctx.moveTo(280, 140);
		ctx.lineTo(280, 220);
		ctx.stroke();
	}

	if (stage >= 3) {
		ctx.beginPath();
		ctx.moveTo(280, 160);
		ctx.lineTo(245, 195);
		ctx.stroke();
	}

	if (stage >= 4) {
		ctx.beginPath();
		ctx.moveTo(280, 160);
		ctx.lineTo(315, 195);
		ctx.stroke();
	}

	if (stage >= 5) {
		ctx.beginPath();
		ctx.moveTo(280, 220);
		ctx.lineTo(255, 270);
		ctx.stroke();
	}

	if (stage >= 6) {
		ctx.beginPath();
		ctx.moveTo(280, 220);
		ctx.lineTo(305, 270);
		ctx.stroke();
	}
}

const Game = {
	maxWrong: 6,
	word: "",
	hint: "",
	display: [],
	used: new Set(),
	wrong: 0,
	over: false,

	start(item) {
		this.word = item.word.toUpperCase();
		this.hint = item.hint;
		this.display = Array.from(this.word, (c) => (/[A-Z]/.test(c) ? "_" : c));
		this.used = new Set();
		this.wrong = 0;
		this.over = false;
		this.update();
	},

	guess(letter) {
		if (this.over) return;
		if (this.used.has(letter)) return;
		this.used.add(letter);

		let hit = false;
		for (let i = 0; i < this.word.length; i++) {
			if (this.word[i] === letter) {
				this.display[i] = letter;
				hit = true;
			}
		}

		if (!hit) this.wrong++;
		this.check();
		this.update();
	},

	check() {
		const won = this.display.join("") === this.word;
		const lost = this.wrong >= this.maxWrong;

		if (won) {
			this.over = true;
			setResult("You WON! Press Play Again.", "win");
		} else if (lost) {
			this.over = true;
			setResult(`You LOST! Word was: ${this.word}. Press Play Again.`, "lose");
		}
	},

	update() {
		hintText.textContent = this.hint;
		wrongCountEl.textContent = String(this.wrong);
		buildSlots(this.display);
		drawStage(this.wrong);

		guessBtn.disabled = this.over;
		letterInput.disabled = this.over;
		playAgainBtn.disabled = !this.over;

		lettersArea.querySelectorAll(".letterBtn").forEach((btn) => {
			const ch = btn.textContent;
			const disable = this.used.has(ch) || this.over;
			btn.disabled = disable;
			btn.classList.toggle("used", disable);
		});
	}
};

async function loadWords() {
	const r = await fetch("./words.json");
	const d = await r.json();
	return d.words;
}

function randomItem(list) {
	return list[Math.floor(Math.random() * list.length)];
}

function startGame() {
	clearResult();
	buildLetters((letter, btn) => {
		btn.disabled = true;
		btn.classList.add("used");
		Game.guess(letter);
	});

	const item = randomItem(wordList);
	Game.start(item);
	letterInput.value = "";
	letterInput.focus();
}

guessForm.addEventListener("submit", (e) => {
	e.preventDefault();
	const letter = upperLetter(letterInput.value);
	letterInput.value = "";
	if (!letter) return;
	Game.guess(letter);
});

playAgainBtn.addEventListener("click", () => startGame());

showFade();

loadWords()
	.then((words) => {
		wordList = words;
		startGame();
	})
	.catch(() => {
		setResult("Could not load words.json. Check that it is in the repo root and GitHub Pages is enabled.", "lose");
		drawStage(0);
	});
