import fp from 'fastify-plugin';
import view from '@fastify/view';
import { Eta } from 'eta';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default fp(async (app, options) => {
  const eta = new Eta();

  await app.register(view, {
    engine: { eta },
    root: path.join(__dirname, '..', 'views'), 
  });
});
