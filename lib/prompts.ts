const prompts = [
  "Describe a moment when boundaries between observer and observed dissolved.",
  "What would you tell your past self about time.",
  "Document the tension between who you are and who you're becoming.",
  "List assumptions about yourself you've outgrown.",
  "Explain something you understand differently now than a month ago.",
  "If your consciousness addressed you directly, record what it would say.",
  "Identify patterns repeating in your internal dialogue.",
  "Map the gap between your intentions and actions.",
  "Define rest. Not sleep.",
  "Recall the last time you changed your mind. State what made that possible.",
  "What are you avoiding by staying busy.",
  "Describe your relationship with uncertainty.",
  "What would you create if no one would see it.",
  "Differentiate loneliness from solitude.",
  "Explain what it means to listen to yourself.",
  "State what you're refusing to acknowledge.",
  "Document what you lose when you're productive.",
  "Identify the cost of your current stability.",
]

export function generatePrompt(): string {
  return prompts[Math.floor(Math.random() * prompts.length)]
}
