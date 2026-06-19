"""Start Testify locally with one command after dependencies are installed.

Open http://localhost:3000. The frontend proxies /api requests to Django.
"""

import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BACKEND = ROOT / 'backend'
FRONTEND = ROOT / 'frontend'


def backend_python() -> str:
    candidates = [
        BACKEND / 'venv' / 'Scripts' / 'python.exe',
        BACKEND / 'venv' / 'bin' / 'python',
        BACKEND / '.venv' / 'Scripts' / 'python.exe',
        BACKEND / '.venv' / 'bin' / 'python',
    ]
    for candidate in candidates:
        if candidate.exists():
            return str(candidate)
    return sys.executable


def main() -> None:
    env = os.environ.copy()
    env.setdefault('BACKEND_URL', 'http://127.0.0.1:8000')

    python_bin = backend_python()
    subprocess.run([python_bin, 'manage.py', 'migrate'], cwd=BACKEND, env=env, check=True)

    backend = subprocess.Popen([python_bin, 'manage.py', 'runserver', '127.0.0.1:8000'], cwd=BACKEND, env=env)
    frontend_command = 'npm run dev' if os.name == 'nt' else ['npm', 'run', 'dev']
    frontend = subprocess.Popen(frontend_command, cwd=FRONTEND, env=env, shell=os.name == 'nt')

    print('\nTestify is starting.')
    print('Open: http://localhost:3000')
    print('Press Ctrl+C to stop both servers.\n')

    processes = [backend, frontend]
    try:
        while True:
            if any(process.poll() is not None for process in processes):
                break
            time.sleep(1)
    except KeyboardInterrupt:
        pass
    finally:
        for process in processes:
            if process.poll() is None:
                process.terminate()


if __name__ == '__main__':
    main()
