import { app } from './app.js';

const PORT = Number(process.env.PORT) || 4000;

if (!process.env.VERCEL && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  app.listen(PORT, () => {
    console.log(`🌿 Elwell App API running on http://localhost:${PORT}`);
  });
}

export default app;
