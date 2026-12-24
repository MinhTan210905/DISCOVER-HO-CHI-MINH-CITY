// npm run db:migrate - tạo hoặc nâng cấp database, giữ nguyên dữ liệu đang có
import { runScript } from './lib.js';
import { migrate, printNextSteps } from './migration.js';

runScript(async () => {
  await migrate();
  await printNextSteps();
});
