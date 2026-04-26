const adjectives = [
  "Shadow", "Neon", "Cosmic", "Phantom", "Silent", "Blazing", "Frozen",
  "Hidden", "Ancient", "Electric", "Hollow", "Crimson", "Velvet", "Steel",
  "Wild", "Dark", "Mystic", "Burning", "Silver", "Golden"
];

const nouns = [
  "Fox", "Wolf", "Hawk", "Tiger", "Raven", "Phoenix", "Cobra", "Lynx",
  "Viper", "Eagle", "Falcon", "Panther", "Dragon", "Shark", "Bear",
  "Jaguar", "Hydra", "Specter", "Ghost", "Titan"
];

const generateAnonymousName = () => {
  const adj  = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num  = Math.floor(10 + Math.random() * 90); // 10-99
  return `${adj}${noun}${num}`;
};

module.exports = generateAnonymousName;
