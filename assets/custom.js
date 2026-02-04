const lowercaseLetters = "abcdefghijklmnopqrstuvwxyz";
const uppercaseLetters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const numbers = "0123456789";
const symbols = "~`!@#$%^&*()-_=+[]{}|;:',.<>?/\"\\";

// DOM Elements
const lengthEl = document.getElementById("length");
const lowercaseEl = document.getElementById("lowercase");
const uppercaseEl = document.getElementById("uppercase");
const numbersEl = document.getElementById("numbers");
const symbolsEl = document.getElementById("symbols");
const generateBtn = document.getElementById("generate");
const clearBtn = document.getElementById("clear");
const passwordEl = document.getElementById("password");
const strengthLevel = document.getElementById("strength-level");
const copyBtn = document.getElementById("copy"); // Add this button in HTML

// Strength meter configuration
const strengthConfig = {
  weak: { color: "#ef4444", min: 0, max: 39 },
  medium: { color: "#f59e0b", min: 40, max: 79 },
  strong: { color: "#10b981", min: 80, max: 100 }
};

// Initialize
document.addEventListener("DOMContentLoaded", () => {
  updateStrengthIndicator();
});

// Event Listeners
generateBtn.addEventListener("click", generatePassword);
clearBtn.addEventListener("click", clearPassword);
copyBtn.addEventListener("click", copyPassword);

// Add input listeners for real-time updates
lengthEl.addEventListener("input", updateStrengthIndicator);
lowercaseEl.addEventListener("change", updateStrengthIndicator);
uppercaseEl.addEventListener("change", updateStrengthIndicator);
numbersEl.addEventListener("change", updateStrengthIndicator);
symbolsEl.addEventListener("change", updateStrengthIndicator);

function generatePassword() {
  const length = parseInt(lengthEl.value);
  let characters = "";
  let password = "";

  // Build character set
  if (lowercaseEl.checked) characters += lowercaseLetters;
  if (uppercaseEl.checked) characters += uppercaseLetters;
  if (numbersEl.checked) characters += numbers;
  if (symbolsEl.checked) characters += symbols;

  if (!characters) {
    showNotification("Please select at least one character type!", "error");
    return;
  }

  // Generate password using cryptographically stronger method
  const buffer = new Uint32Array(length);
  window.crypto.getRandomValues(buffer);
  
  password = Array.from(buffer, n => 
    characters[n % characters.length]
  ).join('');

  passwordEl.value = password;
  updateStrengthIndicator();
}

function checkStrength(password) {
  let score = 0;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const length = password.length;

  // Length score
  score += Math.min(Math.floor(length / 4) * 10, 30);

  // Character type score
  score += [hasLower, hasUpper, hasNumber, hasSymbol]
    .filter(Boolean).length * 15;

  // Deduct for poor combinations
  if ((hasLower && hasUpper) || (hasNumber && hasSymbol)) score += 10;
  if (/password/i.test(password)) score -= 30;
  if (/(.)\1{2,}/.test(password)) score -= 20;

  return Math.min(Math.max(score, 0), 100);
}

function updateStrengthIndicator() {
  const password = passwordEl.value;
  const strength = checkStrength(password);
  let strengthText = "Weak";
  let color = strengthConfig.weak.color;

  if (strength >= strengthConfig.strong.min) {
    strengthText = "Strong";
    color = strengthConfig.strong.color;
  } else if (strength >= strengthConfig.medium.min) {
    strengthText = "Medium";
    color = strengthConfig.medium.color;
  }

  strengthLevel.textContent = strengthText;
  strengthLevel.style.color = color;
  
  // Update progress bar (add this element in HTML)
  const progressBar = document.getElementById("strength-progress");
  if (progressBar) {
    progressBar.style.width = `${strength}%`;
    progressBar.style.backgroundColor = color;
  }
}

function copyPassword() {
  if (!passwordEl.value) {
    showNotification("No password to copy!", "warning");
    return;
  }

  navigator.clipboard.writeText(passwordEl.value)
    .then(() => showNotification("Password copied to clipboard!", "success"))
    .catch(() => showNotification("Failed to copy password", "error"));
}

function clearPassword() {
  passwordEl.value = "";
  strengthLevel.textContent = "N/A";
  strengthLevel.style.color = "inherit";
  showNotification("Password cleared!", "info");
  
  // Reset progress bar
  const progressBar = document.getElementById("strength-progress");
  if (progressBar) {
    progressBar.style.width = "0%";
  }
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.classList.add("fade-out");
    setTimeout(() => notification.remove(), 300);
  }, 1700);
}
