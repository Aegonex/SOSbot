import 'dotenv/config';
import { getRPSChoices } from './game.js';
import { capitalize, InstallGlobalCommands } from './utils.js';

// Get the game choices from game.js
function createCommandChoices() {
  const choices = getRPSChoices();
  const commandChoices = [];

  for (let choice of choices) {
    commandChoices.push({
      name: capitalize(choice),
      value: choice.toLowerCase(),
    });
  }

  return commandChoices;
}


// Launch gacha activity
const PLAY_COMMAND = {
  name: 'play',
  description: 'เปิดระบบสุ่มยศ Gacha Roll',
  type: 1,
  integration_types: [0],
  contexts: [0],
};

const ALL_COMMANDS = [PLAY_COMMAND];

InstallGlobalCommands(process.env.APP_ID, ALL_COMMANDS);
