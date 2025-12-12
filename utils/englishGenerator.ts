import { Difficulty, EnglishTopic, Question } from "../types";

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const SPELLING_WORDS = {
  EASY: [
    { correct: 'Happy', wrong: ['Hapy', 'Happi', 'Haappy'] },
    { correct: 'Run', wrong: ['Rnn', 'Runn', 'Ran'] },
    { correct: 'Blue', wrong: ['Bleu', 'Bloo', 'Blu'] },
    { correct: 'Friend', wrong: ['Frend', 'Freind', 'Frind'] },
    { correct: 'School', wrong: ['Skool', 'Sckool', 'Scool'] },
    { correct: 'Dog', wrong: ['Dogg', 'Doog', 'Bog'] },
    { correct: 'Play', wrong: ['Pla', 'Plai', 'Pley'] },
  ],
  MEDIUM: [
    { correct: 'Beautiful', wrong: ['Beutiful', 'Beatiful', 'Beautifull'] },
    { correct: 'Because', wrong: ['Becoz', 'Becuse', 'Becuase'] },
    { correct: 'Believe', wrong: ['Beleive', 'Belive', 'Biliet'] },
    { correct: 'Friend', wrong: ['Freind', 'Frend', 'Frined'] },
    { correct: 'People', wrong: ['Peeple', 'Poeple', 'Peple'] },
    { correct: 'Summer', wrong: ['Sumer', 'Summmer', 'Sommer'] },
    { correct: 'Little', wrong: ['Litle', 'Littil', 'Litlle'] },
  ],
  HARD: [
    { correct: 'Necessary', wrong: ['Neccessary', 'Necesary', 'Neccecary'] },
    { correct: 'Embarrass', wrong: ['Embarass', 'Emberass', 'Embarras'] },
    { correct: 'Accommodate', wrong: ['Acommodate', 'Accomodate', 'Acomodate'] },
    { correct: 'Rhythm', wrong: ['Rythm', 'Rhythym', 'Rythem'] },
    { correct: 'Guarantee', wrong: ['Garantee', 'Guaranty', 'Garentee'] },
    { correct: 'Environment', wrong: ['Enviroment', 'Enviornment', 'Enviromant'] },
  ]
};

const GRAMMAR_QUESTIONS = {
  EASY: [
    { text: "She ___ to the park.", correct: "went", options: ["went", "goed", "going", "go"] },
    { text: "They ___ playing soccer.", correct: "are", options: ["are", "is", "am", "be"] },
    { text: "___ is your name?", correct: "What", options: ["What", "When", "Why", "Where"] },
    { text: "I have two ___.", correct: "cats", options: ["cats", "cat", "cates", "catts"] },
  ],
  MEDIUM: [
    { text: "Yesterday, I ___ a delicious apple.", correct: "ate", options: ["ate", "eated", "eat", "eaten"] },
    { text: "He is the ___ runner in the class.", correct: "fastest", options: ["fastest", "faster", "fast", "most fast"] },
    { text: "We have ___ here for two years.", correct: "lived", options: ["lived", "live", "living", "lives"] },
    { text: "The birds ___ flying south.", correct: "are", options: ["are", "is", "was", "am"] },
  ],
  HARD: [
    { text: "If I ___ known, I would have come.", correct: "had", options: ["had", "have", "has", "did"] },
    { text: "The book ___ by the author.", correct: "was written", options: ["was written", "wrote", "was wrote", "writing"] },
    { text: "She prefers coffee ___ tea.", correct: "to", options: ["to", "than", "over", "from"] },
    { text: "Neither John ___ Mary went.", correct: "nor", options: ["nor", "or", "and", "but"] },
  ]
};

const ANTONYMS = {
  EASY: [
    { word: "Hot", correct: "Cold", options: ["Cold", "Warm", "Big", "Red"] },
    { word: "Up", correct: "Down", options: ["Down", "Left", "High", "Low"] },
    { word: "Happy", correct: "Sad", options: ["Sad", "Glad", "Fun", "Mad"] },
    { word: "Fast", correct: "Slow", options: ["Slow", "Quick", "Run", "Walk"] },
  ],
  MEDIUM: [
    { word: "Ancient", correct: "Modern", options: ["Modern", "Old", "Dusty", "Broken"] },
    { word: "Create", correct: "Destroy", options: ["Destroy", "Make", "Build", "Fix"] },
    { word: "Brave", correct: "Cowardly", options: ["Cowardly", "Strong", "Fearless", "Bold"] },
    { word: "Whisper", correct: "Yell", options: ["Yell", "Talk", "Sing", "Sleep"] },
  ],
  HARD: [
    { word: "Abundant", correct: "Scarce", options: ["Scarce", "Plentiful", "Many", "Rich"] },
    { word: "Artificial", correct: "Natural", options: ["Natural", "Fake", "Plastic", "False"] },
    { word: "Transparent", correct: "Opaque", options: ["Opaque", "Clear", "Glass", "See-through"] },
    { word: "Optimistic", correct: "Pessimistic", options: ["Pessimistic", "Happy", "Sad", "Hopeful"] },
  ]
};

const VOCAB_FUN = {
  EASY: [
     { text: "A baby cat is called a...", correct: "Kitten", options: ["Kitten", "Puppy", "Cub", "Foal"], explanation: "Baby cats are kittens." },
     { text: "A group of fish is called a...", correct: "School", options: ["School", "Class", "Team", "Pack"], explanation: "Fish swim together in schools." },
  ],
  MEDIUM: [
     { text: "What do you call a person who travels to space?", correct: "Astronaut", options: ["Astronaut", "Pilot", "Scientist", "Driver"], explanation: "Astronauts explore the universe." },
     { text: "A very tall building is called a...", correct: "Skyscraper", options: ["Skyscraper", "Tower", "House", "Shed"], explanation: "It scrapes the sky!" },
  ],
  HARD: [
     { text: "What is a synonym for 'Huge'?", correct: "Gigantic", options: ["Gigantic", "Tiny", "Small", "Soft"], explanation: "Gigantic means very, very big." },
     { text: "A story about someone's life written by themselves is an...", correct: "Autobiography", options: ["Autobiography", "Biography", "Novel", "Fable"], explanation: "Auto means self." },
  ]
}

export const generateEnglishProblem = (topic: EnglishTopic, difficulty: Difficulty): Question => {
  
  // Handle MIXED by randomly selecting a topic
  let currentTopic = topic;
  if (currentTopic === 'MIXED') {
    const topics: EnglishTopic[] = ['SPELLING', 'GRAMMAR', 'VOCABULARY', 'ANTONYMS'];
    currentTopic = topics[getRandomInt(0, 3)];
  }

  // Fallback to spelling if random selection fails
  if (currentTopic === 'VOCABULARY' && !VOCAB_FUN[difficulty]) currentTopic = 'ANTONYMS';

  switch (currentTopic) {
    case 'SPELLING': {
      const list = SPELLING_WORDS[difficulty];
      const item = list[getRandomInt(0, list.length - 1)];
      const options = [item.correct, ...item.wrong].sort(() => Math.random() - 0.5);
      return {
        id: `eng-spell-${Date.now()}`,
        text: "Which word is spelled correctly?",
        options,
        correctAnswer: item.correct,
        explanation: `The correct spelling is "${item.correct}".`,
        isWordProblem: false
      };
    }
    
    case 'GRAMMAR': {
      const list = GRAMMAR_QUESTIONS[difficulty];
      const item = list[getRandomInt(0, list.length - 1)];
      const options = item.options.sort(() => Math.random() - 0.5);
      return {
        id: `eng-gram-${Date.now()}`,
        text: item.text,
        options,
        correctAnswer: item.correct,
        explanation: `"${item.correct}" is the correct form here.`,
        isWordProblem: false
      };
    }

    case 'ANTONYMS': {
      const list = ANTONYMS[difficulty];
      const item = list[getRandomInt(0, list.length - 1)];
      const options = item.options.sort(() => Math.random() - 0.5);
      return {
        id: `eng-ant-${Date.now()}`,
        text: `What is the opposite of "${item.word}"?`,
        options,
        correctAnswer: item.correct,
        explanation: `The opposite of ${item.word} is ${item.correct}.`,
        isWordProblem: false
      };
    }

    case 'VOCABULARY': {
        const list = VOCAB_FUN[difficulty] || VOCAB_FUN['EASY'];
        const item = list[getRandomInt(0, list.length - 1)];
        const options = item.options.sort(() => Math.random() - 0.5);
        return {
          id: `eng-vocab-${Date.now()}`,
          text: item.text,
          options,
          correctAnswer: item.correct,
          explanation: item.explanation,
          isWordProblem: false
        };
    }

    default:
      return generateEnglishProblem('SPELLING', difficulty);
  }
};