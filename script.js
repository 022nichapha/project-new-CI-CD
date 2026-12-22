let count = 0;

const countDisplay = document.getElementById("count");
const increaseBtn = document.getElementById("increaseBtn");
const decreaseBtn = document.getElementById("decreaseBtn");
const resetBtn = document.getElementById("resetBtn");

function updateDisplay() {
  countDisplay.textContent = count;
  if (count > 0) {
    countDisplay.style.color = "#4ade80";
  } else if (count < 0) {
    countDisplay.style.color = "#f87171";
  } else {
    countDisplay.style.color = "#38bdf8";
  }
}

increaseBtn.addEventListener("click", () => {
  count++;
  updateDisplay();
});

decreaseBtn.addEventListener("click", () => {
  count--;
  updateDisplay();
});

resetBtn.addEventListener("click", () => {
  count = 0;
  updateDisplay();
});
