import { migrator } from './umzug.js';

migrator.runAsCLI().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});
