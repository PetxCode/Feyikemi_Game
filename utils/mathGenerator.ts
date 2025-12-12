import { Difficulty, OperationType, Question } from "../types";

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const generateMathProblem = (operation: OperationType, difficulty: Difficulty): Question => {
  let num1 = 0;
  let num2 = 0;
  let answer = 0;
  let operatorSymbol = '';

  const getRange = () => {
    switch (difficulty) {
      case 'EASY': return [1, 10];
      case 'MEDIUM': return [10, 50];
      case 'HARD': return [20, 100];
      default: return [1, 10];
    }
  };

  const range = getRange();

  // Select operation if MIXED
  let currentOp = operation;
  if (currentOp === 'MIXED') {
    const ops: OperationType[] = ['ADDITION', 'SUBTRACTION', 'MULTIPLICATION', 'DIVISION'];
    currentOp = ops[getRandomInt(0, 3)];
  }

  switch (currentOp) {
    case 'ADDITION':
      num1 = getRandomInt(range[0], range[1]);
      num2 = getRandomInt(range[0], range[1]);
      answer = num1 + num2;
      operatorSymbol = '+';
      break;
    case 'SUBTRACTION':
      num1 = getRandomInt(range[0], range[1]);
      num2 = getRandomInt(range[0], num1); // Ensure positive result
      answer = num1 - num2;
      operatorSymbol = '-';
      break;
    case 'MULTIPLICATION':
      // Adjust range for multiplication to keep it reasonable
      const multMax = difficulty === 'EASY' ? 5 : difficulty === 'MEDIUM' ? 9 : 12;
      num1 = getRandomInt(1, multMax);
      num2 = getRandomInt(1, multMax);
      answer = num1 * num2;
      operatorSymbol = '×';
      break;
    case 'DIVISION':
      const divMax = difficulty === 'EASY' ? 5 : difficulty === 'MEDIUM' ? 9 : 12;
      num2 = getRandomInt(1, divMax);
      answer = getRandomInt(1, divMax);
      num1 = num2 * answer; // Ensure clean division
      operatorSymbol = '÷';
      break;
    default:
      break;
  }

  // Generate distractors
  const options = new Set<string>();
  options.add(answer.toString());
  
  while (options.size < 4) {
    const offset = getRandomInt(-5, 5);
    const distractor = answer + offset;
    if (distractor >= 0 && distractor !== answer) {
      options.add(distractor.toString());
    }
  }

  return {
    id: `local-${Date.now()}`,
    text: `${num1} ${operatorSymbol} ${num2} = ?`,
    options: Array.from(options).sort(() => Math.random() - 0.5),
    correctAnswer: answer.toString(),
    explanation: `${num1} ${operatorSymbol} ${num2} equals ${answer}`,
    isWordProblem: false
  };
};
