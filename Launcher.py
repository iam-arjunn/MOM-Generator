import os
import shutil
import subprocess
import sys
import time
import webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT, "Backend")
FRONTEND_DIR = os.path.join(ROOT, "Frontend")
VENV_DIR = os.path.join(BACKEND_DIR, "venv")


def get_venv_python() -> str:
    if os.name == "nt":
        return os.path.join(VENV_DIR, "Scripts", "python.exe")
    return os.path.join(VENV_DIR, "bin", "python")


def ensure_backend_ready() -> str:
    venv_python = get_venv_python()
    alt_venv = (
        os.path.join(BACKEND_DIR, ".venv", "Scripts", "python.exe")
        if os.name == "nt"
        else os.path.join(BACKEND_DIR, ".venv", "bin", "python")
    )
    if os.path.isfile(alt_venv):
        venv_python = alt_venv

    if not os.path.isfile(venv_python):
        print("[Setup] Creating Backend virtual environment...")
        subprocess.check_call([sys.executable, "-m", "venv", VENV_DIR])
        venv_python = get_venv_python()

    check = subprocess.run(
        [venv_python, "-c", "import uvicorn, fastapi, pydantic_settings"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    if check.returncode != 0:
        req_file = os.path.join(BACKEND_DIR, "requirements.txt")
        if os.path.isfile(req_file):
            print("[Setup] Installing Backend dependencies...")
            subprocess.check_call([venv_python, "-m", "pip", "install", "--upgrade", "pip"])
            subprocess.check_call([venv_python, "-m", "pip", "install", "-r", req_file])

    return venv_python


def ensure_frontend_ready() -> str:
    npm_exe = shutil.which("npm")
    if not npm_exe:
        raise FileNotFoundError(
            "npm was not found in PATH. Please install Node.js and restart your terminal."
        )
    if not os.path.isdir(os.path.join(FRONTEND_DIR, "node_modules")):
        print("[Setup] Installing Frontend dependencies (npm install)...")
        subprocess.check_call([npm_exe, "install"], cwd=FRONTEND_DIR)
    return npm_exe


def stop_process(proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    try:
        if os.name == "nt":
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
        else:
            proc.terminate()
            proc.wait(timeout=5)
    except Exception:
        proc.kill()


def main() -> None:
    python_exe = ensure_backend_ready()
    npm_exe = ensure_frontend_ready()

    print(f"\nUsing Python: {python_exe}")
    print(f"Using npm:    {npm_exe}\n")

    print("Starting Backend...")
    backend = subprocess.Popen(
        [python_exe, "-m", "uvicorn", "main:app", "--reload"],
        cwd=BACKEND_DIR,
    )
    time.sleep(3)

    print("Starting Frontend...")
    frontend = subprocess.Popen([npm_exe, "run", "dev"], cwd=FRONTEND_DIR)
    time.sleep(5)

    print("Opening Browser...")
    webbrowser.open("http://localhost:5173")
    webbrowser.open("http://127.0.0.1:8000/docs")

    try:
        backend.wait()
        frontend.wait()
    except KeyboardInterrupt:
        print("\nStopping servers...")
        stop_process(backend)
        stop_process(frontend)
        print("Done.")


if __name__ == "__main__":
    main()
