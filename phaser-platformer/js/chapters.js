// ============================================================
//  CHAPTER & LEVEL DATA
// ============================================================
//
//  Same schema as the original Educational_Platformer_Template.html
//  This is the only file you regularly edit when making a new game.
//
//  See ../docs/Phaser_Engine_Brief.md for full schema docs.
// ============================================================

const CHAPTERS = [
  // ---------- SAMPLE CHAPTER 1 (replace with your own) ----------
  {
    num: 1,
    title: "Sample Chapter Title",
    subtitle: "A short tagline goes here",
    intro: "Two or three sentences setting up this level. What's the player about to learn? What's the situation? Keep it brief but evocative.",
    theme: "rainforest_dawn",
    bossName: "The First Guardian",
    quizGates: [
      {
        q: "Sample gate question — what is the most important fact from this chapter?",
        a: ["A wrong answer", "Another wrong answer", "The correct answer", "A fourth option"],
        correct: 2,
        explain: "Brief explanation of why this is correct. This shows up after they answer."
      },
      {
        q: "Second gate question — chapters can have 1-3 gates.",
        a: ["First option", "Second option (correct)", "Third option"],
        correct: 1,
        explain: "Why option 2 is right."
      }
    ],
    bossQuestions: [
      {
        q: "Sample boss question 1 — boss questions should be a bit harder than gate questions.",
        a: ["Wrong", "Correct answer", "Wrong", "Wrong"],
        correct: 1,
        explain: "Explanation here teaches the lesson regardless of whether they got it right."
      },
      {
        q: "Sample boss question 2 — bosses ask 2-5 questions in a row.",
        a: ["Right answer", "Wrong", "Wrong"],
        correct: 0,
        explain: "Notice answers can be 2, 3, or 4 options — pick whatever fits."
      }
    ]
  }

  // Add more chapters here when ready.
];
