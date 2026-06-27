
## 📁 Directory Structure

```text
word-unscrambler/
├── api/
│   └── unscramble.php   # PHP Backend controller & solving engine
│   └── words.txt        # Local dictionary file (created on first run)
├── index.html           # Main user interface layout
├── style.css            # Custom CSS themes and styles
├── app.js               # Frontend controller & API communicator
└── README.md            # Project documentation (this file)
```

---

## 🚀 How to Run the Project

Browsers cannot run PHP files directly through the file protocol (e.g., `file:///C:/...`). You must load the project through a local server.

### Method 1: Using XAMPP / WAMP / Laragon (Easiest)
1. Copy the entire `word-unscrambler` directory into your local server's web root:
   * **XAMPP**: `C:\xampp\htdocs\word-unscrambler`
   * **WAMP**: `C:\wamp64\www\word-unscrambler`
   * **Laragon**: `C:\laragon\www\word-unscrambler`
2. Start the **Apache** server from your server control panel.
3. Open your browser and navigate to:
   `http://localhost/word-unscrambler/index.html`

### Method 2: Running via PHP CLI (Built-in Server)
If you have PHP installed but it is not in your system environment variable path:
1. Open Command Prompt or PowerShell.
2. Start the built-in server by running:
   ```bash
   C:\xampp\php\php.exe -S localhost:8000 -t C:\Users\hp\.gemini\antigravity\scratch\word-unscrambler
   ```
   *(Note: Replace `C:\xampp\php\php.exe` with your actual PHP binary path if it is placed elsewhere)*.
3. Open your browser and go to:
   `http://localhost:8000`
