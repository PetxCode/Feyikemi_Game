import { Difficulty, ArtsTopic, Question } from "../types";

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const ARTS_QUESTIONS: Record<string, Record<Difficulty, { text: string; correct: string; options: string[]; explanation: string }[]>> = {
  COLORS: {
    EASY: [
      { text: "What color is the sky on a clear day?", correct: "Blue", options: ["Blue", "Green", "Red", "Yellow"], explanation: "The sky usually looks blue." },
      { text: "Mix Red and Yellow to get...", correct: "Orange", options: ["Orange", "Purple", "Green", "Blue"], explanation: "Red + Yellow = Orange." },
      { text: "What color is a banana?", correct: "Yellow", options: ["Yellow", "Purple", "Red", "Blue"], explanation: "Ripe bananas are yellow." },
      { text: "What color is grass?", correct: "Green", options: ["Green", "Blue", "Red", "Pink"], explanation: "Grass is green because of chlorophyll." },
    ],
    MEDIUM: [
      { text: "Mix Blue and Red to get...", correct: "Purple", options: ["Purple", "Orange", "Green", "Brown"], explanation: "Blue + Red = Purple (Violet)." },
      { text: "Which of these is a cool color?", correct: "Blue", options: ["Blue", "Red", "Orange", "Yellow"], explanation: "Blue, Green, and Purple are cool colors." },
      { text: "Mix Blue and Yellow to get...", correct: "Green", options: ["Green", "Purple", "Orange", "Brown"], explanation: "Blue + Yellow = Green." },
    ],
    HARD: [
      { text: "What are the three primary colors?", correct: "Red, Blue, Yellow", options: ["Red, Blue, Yellow", "Orange, Green, Purple", "Black, White, Grey", "Pink, Teal, Gold"], explanation: "Primary colors cannot be made by mixing others." },
      { text: "What do you get if you mix all paint colors?", correct: "Brown/Black", options: ["Brown/Black", "White", "Rainbow", "Gold"], explanation: "Mixing all pigments usually creates a muddy brown or black." },
      { text: "What happens if you add White to Red?", correct: "Pink", options: ["Pink", "Dark Red", "Purple", "Orange"], explanation: "Adding white creates a tint, making Pink." },
    ]
  },
  SHAPES: {
    EASY: [
      { text: "Which shape has 3 sides?", correct: "Triangle", options: ["Triangle", "Square", "Circle", "Star"], explanation: "A triangle has three straight sides." },
      { text: "Which shape is round like a ball?", correct: "Circle", options: ["Circle", "Square", "Triangle", "Rectangle"], explanation: "A circle is perfectly round." },
      { text: "Which shape has 4 sides?", correct: "Square", options: ["Square", "Triangle", "Circle", "Star"], explanation: "Squares and Rectangles have 4 sides." },
    ],
    MEDIUM: [
      { text: "Which shape has 4 equal sides?", correct: "Square", options: ["Square", "Rectangle", "Triangle", "Oval"], explanation: "A square has four sides of the same length." },
      { text: "How many sides does a hexagon have?", correct: "6", options: ["6", "5", "8", "4"], explanation: "Hexa means six." },
      { text: "What shape is a can of soda?", correct: "Cylinder", options: ["Cylinder", "Sphere", "Cube", "Cone"], explanation: "A cylinder has circular ends and straight sides." },
    ],
    HARD: [
      { text: "What is a shape with 8 sides called?", correct: "Octagon", options: ["Octagon", "Hexagon", "Pentagon", "Decagon"], explanation: "Octo means eight, like an Octopus." },
      { text: "Which is a 3D shape?", correct: "Cube", options: ["Cube", "Square", "Circle", "Triangle"], explanation: "A cube is a 3D box shape." },
      { text: "What shape is an ice cream cone?", correct: "Cone", options: ["Cone", "Sphere", "Cube", "Pyramid"], explanation: "It has a circular base and a point." },
    ]
  },
  MUSIC: {
    EASY: [
      { text: "Which instrument do you hit with sticks?", correct: "Drums", options: ["Drums", "Flute", "Guitar", "Piano"], explanation: "Drums are percussion instruments played with sticks." },
      { text: "Which instrument has black and white keys?", correct: "Piano", options: ["Piano", "Violin", "Trumpet", "Drums"], explanation: "A piano has keys you press." },
      { text: "Which instrument has strings?", correct: "Guitar", options: ["Guitar", "Drums", "Flute", "Trumpet"], explanation: "You strum the strings on a guitar." },
    ],
    MEDIUM: [
      { text: "Which family does the Trumpet belong to?", correct: "Brass", options: ["Brass", "Woodwind", "String", "Percussion"], explanation: "The trumpet is made of brass." },
      { text: "How many strings does a standard guitar have?", correct: "6", options: ["6", "4", "8", "10"], explanation: "Most guitars have 6 strings." },
      { text: "Which instrument is played with a bow?", correct: "Violin", options: ["Violin", "Guitar", "Piano", "Drums"], explanation: "You move a bow across the strings." },
    ],
    HARD: [
      { text: "Who leads an orchestra?", correct: "Conductor", options: ["Conductor", "Driver", "Singer", "Drummer"], explanation: "The conductor waves a baton to lead the musicians." },
      { text: "What is a fast tempo called?", correct: "Allegro", options: ["Allegro", "Adagio", "Largo", "Andante"], explanation: "Allegro means fast and lively." },
      { text: "Which is the lowest sounding string instrument?", correct: "Double Bass", options: ["Double Bass", "Violin", "Viola", "Cello"], explanation: "The Double Bass is the biggest and deepest." },
    ]
  },
  TOOLS: {
    EASY: [
      { text: "What do you use to cut paper?", correct: "Scissors", options: ["Scissors", "Glue", "Pencil", "Eraser"], explanation: "Scissors are used for cutting." },
      { text: "What do you use to remove pencil marks?", correct: "Eraser", options: ["Eraser", "Pen", "Ruler", "Paint"], explanation: "An eraser rubs out mistakes." },
      { text: "What do you stick paper together with?", correct: "Glue", options: ["Glue", "Scissors", "Pencil", "Ruler"], explanation: "Glue is sticky!" },
    ],
    MEDIUM: [
      { text: "What do artists hold to mix paint on?", correct: "Palette", options: ["Palette", "Plate", "Canvas", "Easel"], explanation: "A palette is used to hold and mix paints." },
      { text: "What do you paint on?", correct: "Canvas", options: ["Canvas", "Easel", "Brush", "Palette"], explanation: "Artists often paint on a canvas." },
    ],
    HARD: [
      { text: "What stands up to hold your painting?", correct: "Easel", options: ["Easel", "Table", "Chair", "Palette"], explanation: "An easel holds the canvas upright." },
      { text: "Which tool is used for sculpting clay?", correct: "Wire tool", options: ["Wire tool", "Brush", "Pencil", "Scissors"], explanation: "Wire tools carve and shape clay." },
    ]
  }
};

export const generateArtsProblem = (topic: ArtsTopic, difficulty: Difficulty): Question => {
  let currentTopic = topic;
  if (currentTopic === 'MIXED') {
    const topics: ArtsTopic[] = ['COLORS', 'SHAPES', 'MUSIC', 'TOOLS'];
    currentTopic = topics[getRandomInt(0, 3)];
  }

  const list = ARTS_QUESTIONS[currentTopic]?.[difficulty] || ARTS_QUESTIONS['COLORS']['EASY'];
  const item = list[getRandomInt(0, list.length - 1)];
  const options = item.options.sort(() => Math.random() - 0.5);

  return {
    id: `art-${Date.now()}`,
    text: item.text,
    options,
    correctAnswer: item.correct,
    explanation: item.explanation,
    isWordProblem: false
  };
};