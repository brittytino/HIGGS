const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const isWin = process.platform === 'win32';
const venvDir = path.join(__dirname, 'venv');
const pythonExecutable = isWin
  ? path.join(venvDir, 'Scripts', 'python.exe')
  : path.join(venvDir, 'bin', 'python');
const uvicornExecutable = isWin
  ? path.join(venvDir, 'Scripts', 'uvicorn.exe')
  : path.join(venvDir, 'bin', 'uvicorn');

if (!fs.existsSync(uvicornExecutable)) {
  console.log('Setting up Python venv and installing dependencies...');
  const pyCmd = isWin ? 'python' : 'python3';
  const venvResult = spawnSync(pyCmd, ['-m', 'venv', 'venv'], { cwd: __dirname, stdio: 'inherit' });
  if (venvResult.status !== 0 || venvResult.error) {
    console.error('Failed to create venv with', pyCmd, venvResult.error || '');
    process.exit(1);
  }
  const pipResult = spawnSync(pythonExecutable, ['-m', 'pip', 'install', '-r', 'requirements.txt'], {
    cwd: __dirname,
    stdio: 'inherit',
  });
  if (pipResult.status !== 0 || pipResult.error) {
    console.error('Failed to install requirements');
    process.exit(1);
  }
}

const args = ['main:app', '--host', '0.0.0.0', '--port', '8000'];
if (process.argv.includes('--reload')) {
  args.push('--reload');
}

console.log('Starting AI Service on port 8000...');
const runner = fs.existsSync(uvicornExecutable) ? uvicornExecutable : (isWin ? 'python' : 'python3');
const runnerArgs = fs.existsSync(uvicornExecutable) ? args : ['-m', 'uvicorn', ...args];
const proc = spawn(runner, runnerArgs, { cwd: __dirname, stdio: 'inherit', shell: true });
proc.on('exit', (code) => process.exit(code || 0));
