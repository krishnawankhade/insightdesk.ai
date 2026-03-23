#!/usr/bin/env python
"""
Complete Setup & Launch Script for InsightDesk
Trains the ML model and starts both Flask and Django servers
"""

import os
import sys
import subprocess
import time
from pathlib import Path

def run_command(cmd, description, shell=False, is_background=False):
    """Run a command with nice output"""
    print(f"\n{'='*60}")
    print(f"🚀 {description}")
    print(f"{'='*60}")
    print(f"Command: {cmd}\n")
    
    try:
        if is_background:
            # Start in background
            if sys.platform == "win32":
                subprocess.Popen(cmd, shell=True)
            else:
                subprocess.Popen(cmd, shell=True)
            print(f"✅ {description} started in background")
        else:
            # Wait for completion
            result = subprocess.run(cmd, shell=shell, check=True)
            print(f"✅ {description} completed successfully")
            return result
    except subprocess.CalledProcessError as e:
        print(f"❌ {description} failed with error code {e.returncode}")
        sys.exit(1)

def main():
    print("\n" + "█"*60)
    print("█" + " "*58 + "█")
    print("█" + "  🤖 InsightDesk - Complete ML + AI Setup  ".center(58) + "█")
    print("█" + " "*58 + "█")
    print("█"*60 + "\n")

    # Get script directory
    script_dir = Path(__file__).parent.absolute()
    ml_dir = script_dir / "ml_model"
    flask_dir = script_dir / "flask_server"
    django_dir = script_dir / "django_app"

    print(f"📁 Project Directory: {script_dir}")
    print(f"📁 ML Model Directory: {ml_dir}")
    print(f"📁 Flask Server Directory: {flask_dir}")
    print(f"📁 Django App Directory: {django_dir}")

    # Step 1: Train ML Model
    print("\n" + "="*60)
    print("STEP 1: Training ML Model")
    print("="*60)
    
    train_script = ml_dir / "train_model.py"
    if train_script.exists():
        if sys.platform == "win32":
            run_command(f'cd "{ml_dir}" && python train_model.py', "Training ML Model")
        else:
            run_command(f'cd {ml_dir} && python train_model.py', "Training ML Model")
    else:
        print(f"⚠️  train_model.py not found at {train_script}")

    # Step 2: Install Flask dependencies
    print("\n" + "="*60)
    print("STEP 2: Installing Flask Dependencies")
    print("="*60)
    
    flask_req = flask_dir / "requirements.txt"
    if flask_req.exists():
        if sys.platform == "win32":
            run_command(f'cd "{flask_dir}" && python -m pip install -r requirements.txt', "Installing Flask dependencies")
        else:
            run_command(f'cd {flask_dir} && python -m pip install -r requirements.txt', "Installing Flask dependencies")

    # Step 3: Install Django dependencies
    print("\n" + "="*60)
    print("STEP 3: Installing Django Dependencies")
    print("="*60)
    
    django_req = django_dir / "requirements.txt"
    if django_req.exists():
        if sys.platform == "win32":
            run_command(f'cd "{django_dir}" && python -m pip install -r requirements.txt', "Installing Django dependencies")
        else:
            run_command(f'cd {django_dir} && python -m pip install -r requirements.txt', "Installing Django dependencies")

    # Step 4: Start Flask Server
    print("\n" + "="*60)
    print("STEP 4: Starting Flask ML Server")
    print("="*60)
    
    if sys.platform == "win32":
        flask_cmd = f'cd "{flask_dir}" && python app.py'
    else:
        flask_cmd = f'cd {flask_dir} && python app.py'
    
    run_command(flask_cmd, "Flask ML Server (Port 5000)", is_background=True)
    time.sleep(3)  # Give Flask time to start

    # Step 5: Start Django Server
    print("\n" + "="*60)
    print("STEP 5: Starting Django Web Server")
    print("="*60)
    
    if sys.platform == "win32":
        django_cmd = f'cd "{django_dir}" && python manage.py runserver'
    else:
        django_cmd = f'cd {django_dir} && python manage.py runserver'
    
    # Note: Django runs in the foreground, so it won't return
    run_command(django_cmd, "Django Web Server (Port 8000)")

if __name__ == '__main__':
    main()
