import subprocess
import time
import webbrowser
import os

ROOT = os.path.dirname(os.path.abspath(__file__))

backend = subprocess.Popen(
    [
        os.path.join(ROOT, "Backend", "venv", "Scripts", "python.exe"),
        "-m",
        "uvicorn",
        "main:app",
        "--reload"
    ],
    cwd=os.path.join(ROOT, "Backend")
)

frontend = subprocess.Popen(
    ["npm", "run", "dev"],
    cwd=os.path.join(ROOT, "Frontend"),
    shell=True
)

print("Starting Backend...")
time.sleep(3)

print("Starting Frontend...")
time.sleep(5)

print("Opening Browser...")

webbrowser.open("http://localhost:5173")
webbrowser.open("http://127.0.0.1:8000/docs")

try:
    backend.wait()
    frontend.wait()
except KeyboardInterrupt:
    print("\nStopping servers...")

    backend.terminate()
    frontend.terminate()

    print("Done.")