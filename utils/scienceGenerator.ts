import { Difficulty, ScienceTopic, Question } from "../types";

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const SCIENCE_QUESTIONS: Record<string, Record<Difficulty, { text: string; correct: string; options: string[]; explanation: string }[]>> = {
  ANIMALS: {
    EASY: [
      { text: "Which animal says 'Moo'?", correct: "Cow", options: ["Cow", "Dog", "Cat", "Sheep"], explanation: "Cows make a mooing sound." },
      { text: "Which animal has a long trunk?", correct: "Elephant", options: ["Elephant", "Lion", "Tiger", "Giraffe"], explanation: "Elephants use their long trunks to eat and drink." },
      { text: "Which animal lives in water?", correct: "Fish", options: ["Fish", "Bird", "Cat", "Monkey"], explanation: "Fish live underwater." },
      { text: "What do caterpillars turn into?", correct: "Butterfly", options: ["Butterfly", "Bee", "Ant", "Spider"], explanation: "Caterpillars make a cocoon and become butterflies." },
      { text: "Which bird can learn to talk?", correct: "Parrot", options: ["Parrot", "Owl", "Eagle", "Duck"], explanation: "Parrots can mimic human speech!" },
    ],
    MEDIUM: [
      { text: "Which animal is the fastest land animal?", correct: "Cheetah", options: ["Cheetah", "Lion", "Horse", "Leopard"], explanation: "Cheetahs can run faster than any other land animal." },
      { text: "What do pandas mostly eat?", correct: "Bamboo", options: ["Bamboo", "Meat", "Fish", "Insects"], explanation: "Pandas love to eat bamboo shoots." },
      { text: "Which bird cannot fly?", correct: "Penguin", options: ["Penguin", "Eagle", "Sparrow", "Parrot"], explanation: "Penguins are birds that swim instead of fly." },
      { text: "What is a group of lions called?", correct: "Pride", options: ["Pride", "Pack", "School", "Flock"], explanation: "Lions live in families called prides." },
      { text: "Which animal has black and white stripes?", correct: "Zebra", options: ["Zebra", "Horse", "Cow", "Tiger"], explanation: "Every zebra has a unique pattern of stripes." },
    ],
    HARD: [
      { text: "What is the largest mammal in the world?", correct: "Blue Whale", options: ["Blue Whale", "Elephant", "Giraffe", "Shark"], explanation: "The Blue Whale is the largest animal to have ever lived." },
      { text: "How many legs does a spider have?", correct: "8", options: ["8", "6", "4", "10"], explanation: "Spiders are arachnids and have 8 legs." },
      { text: "Which animal sleeps standing up?", correct: "Horse", options: ["Horse", "Dog", "Cat", "Human"], explanation: "Horses can lock their legs to sleep while standing." },
      { text: "Which mammal lays eggs?", correct: "Platypus", options: ["Platypus", "Bat", "Whale", "Kangaroo"], explanation: "The platypus and echidna are mammals that lay eggs." },
      { text: "How many hearts does an octopus have?", correct: "3", options: ["3", "1", "2", "4"], explanation: "Octopuses have three hearts to pump blue blood." },
    ]
  },
  PLANTS: {
    EASY: [
      { text: "Which of these needs sunlight to grow?", correct: "Tree", options: ["Tree", "Chair", "A fish", "A rock"], explanation: "Plants like trees need sunlight to make their food." },
      { text: "What color are most leaves?", correct: "Green", options: ["Green", "Blue", "Red", "Black"], explanation: "Most leaves are green because of chlorophyll." },
      { text: "What do plants need to grow?", correct: "Water", options: ["Water", "Candy", "Soda", "Milk"], explanation: "Plants need water and sunlight to grow." },
      { text: "Which part of the plant grows in the ground?", correct: "Roots", options: ["Roots", "Flower", "Leaf", "Fruit"], explanation: "Roots hold the plant in the soil." },
    ],
    MEDIUM: [
      { text: "Which part of the plant grows underground?", correct: "Roots", options: ["Roots", "Leaves", "Flower", "Stem"], explanation: "Roots absorb water from the soil." },
      { text: "What gas do plants release?", correct: "Oxygen", options: ["Oxygen", "Carbon Dioxide", "Helium", "Nitrogen"], explanation: "Plants produce the oxygen we breathe." },
      { text: "What carries water up the plant?", correct: "Stem", options: ["Stem", "Leaf", "Flower", "Seed"], explanation: "The stem acts like a straw for the plant." },
    ],
    HARD: [
      { text: "What is the process of plants making food called?", correct: "Photosynthesis", options: ["Photosynthesis", "Digestion", "Breathing", "Cooking"], explanation: "Photosynthesis uses sunlight to create energy." },
      { text: "Which part of the flower produces pollen?", correct: "Stamen", options: ["Stamen", "Petal", "Stem", "Root"], explanation: "The stamen is the male part of the flower that makes pollen." },
      { text: "What spreads seeds for many plants?", correct: "Wind", options: ["Wind", "Sun", "Moon", "Rocks"], explanation: "Wind, water, and animals help spread seeds." },
    ]
  },
  SPACE: {
    EASY: [
      { text: "What gives us light during the day?", correct: "The Sun", options: ["The Sun", "The Moon", "Stars", "Mars"], explanation: "The Sun lights up our day." },
      { text: "Which planet do we live on?", correct: "Earth", options: ["Earth", "Mars", "Jupiter", "Venus"], explanation: "We live on planet Earth." },
      { text: "What do astronauts wear?", correct: "Spacesuit", options: ["Spacesuit", "Swimsuit", "Pajamas", "Suit and Tie"], explanation: "Spacesuits protect them in space." },
    ],
    MEDIUM: [
      { text: "Which planet is known as the Red Planet?", correct: "Mars", options: ["Mars", "Venus", "Jupiter", "Saturn"], explanation: "Mars has reddish soil." },
      { text: "What is the closest star to Earth?", correct: "The Sun", options: ["The Sun", "Alpha Centauri", "Sirius", "Pole Star"], explanation: "The Sun is actually a star!" },
      { text: "What shape is the Earth?", correct: "Sphere", options: ["Sphere", "Flat", "Square", "Pyramid"], explanation: "Earth is round like a ball (sphere)." },
    ],
    HARD: [
      { text: "Which planet has beautiful rings?", correct: "Saturn", options: ["Saturn", "Mars", "Earth", "Mercury"], explanation: "Saturn is famous for its large, icy rings." },
      { text: "Who was the first person to walk on the moon?", correct: "Neil Armstrong", options: ["Neil Armstrong", "Buzz Aldrin", "Yuri Gagarin", "John Glenn"], explanation: "Neil Armstrong walked on the moon in 1969." },
      { text: "What is a shooting star?", correct: "Meteor", options: ["Meteor", "Comet", "Sun", "Planet"], explanation: "It's a small rock burning up in the sky." },
    ]
  },
  HUMAN_BODY: {
    EASY: [
      { text: "What do you use to smell?", correct: "Nose", options: ["Nose", "Ears", "Eyes", "Mouth"], explanation: "Your nose helps you smell." },
      { text: "How many fingers do you have on one hand?", correct: "5", options: ["5", "4", "6", "10"], explanation: "Most people have 5 fingers on one hand." },
      { text: "What pumps blood in your body?", correct: "Heart", options: ["Heart", "Brain", "Stomach", "Foot"], explanation: "Your heart beats to pump blood." },
    ],
    MEDIUM: [
      { text: "Which organ pumps blood?", correct: "Heart", options: ["Heart", "Lungs", "Brain", "Stomach"], explanation: "The heart pumps blood through your body." },
      { text: "What are teeth made for?", correct: "Chewing", options: ["Chewing", "Smelling", "Hearing", "Walking"], explanation: "Teeth help break down food." },
      { text: "What helps you breathe?", correct: "Lungs", options: ["Lungs", "Heart", "Stomach", "Liver"], explanation: "You breathe air into your lungs." },
    ],
    HARD: [
      { text: "Which bone protects your brain?", correct: "Skull", options: ["Skull", "Ribs", "Spine", "Femur"], explanation: "The skull is like a helmet for your brain." },
      { text: "How many bones are in an adult body?", correct: "206", options: ["206", "100", "500", "150"], explanation: "An adult human has 206 bones." },
      { text: "What is the hardest substance in your body?", correct: "Tooth Enamel", options: ["Tooth Enamel", "Bone", "Nails", "Hair"], explanation: "Enamel on your teeth is harder than bone!" },
    ]
  }
};

export const generateScienceProblem = (topic: ScienceTopic, difficulty: Difficulty): Question => {
  let currentTopic = topic;
  if (currentTopic === 'MIXED') {
    const topics: ScienceTopic[] = ['ANIMALS', 'PLANTS', 'SPACE', 'HUMAN_BODY'];
    currentTopic = topics[getRandomInt(0, 3)];
  }

  const list = SCIENCE_QUESTIONS[currentTopic]?.[difficulty] || SCIENCE_QUESTIONS['ANIMALS']['EASY'];
  const item = list[getRandomInt(0, list.length - 1)];
  const options = item.options.sort(() => Math.random() - 0.5);

  return {
    id: `sci-${Date.now()}`,
    text: item.text,
    options,
    correctAnswer: item.correct,
    explanation: item.explanation,
    isWordProblem: false
  };
};