import * as path from 'node:path';
import { Worker } from 'node:worker_threads';


function runScanInWorker(targetDir: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const workerPath = path.join(__dirname, 'workers', 'scanWorker.ts');
    const worker = new Worker(workerPath, {
      workerData: { targetDir },
      execArgv: ['--import', 'tsx'], // Cho phép Worker chạy trực tiếp file TypeScript
    });

    worker.on('message', (result) => resolve(result));
    worker.on('error', (err) => reject(err));
    worker.on('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker stopped with exit code ${code}`));
      }
    });
  });
}

async function main() {
  const targetDir = process.argv[2] || path.resolve('..');
  const report = await runScanInWorker(targetDir);
  // Xuất JSON thuần ra stdout để PHP đọc được bằng shell_exec / proc_open
  process.stdout.write(JSON.stringify(report));
}

main().catch((err) => {
  process.stderr.write(String(err));
  process.exit(1);
});