# 🛡️ JobShield AI

### *Pause. Check. Apply with confidence.*

JobShield AI is a student project that helps job seekers review job postings for possible scam warning signs. Paste a job description to see potential concerns, a risk level, and practical safety tips.

> ⚠️ **Important:** JobShield AI provides an estimate for awareness. It cannot confirm whether a job is real or fake. Always verify the employer through official channels.

---

## ✨ Features

- 📝 Analyze pasted job descriptions
- 🚩 Highlight possible warning signs, such as upfront fees or requests for sensitive information
- 📊 Show a simple risk level with explanations
- 💡 Provide practical tips for verifying an employer
- 📱 Responsive interface for desktop and mobile

## 🧭 How it works

1. Paste a job posting into the analyzer.
2. Select **Analyze posting**.
3. Review the risk level and the signals found.
4. Verify the company and recruiter independently before sharing information or paying money.

## 🧰 Built with

- **Frontend:** React
- **Backend:** FastAPI (Python)

## 🚀 Run locally

### 1. Start the backend

Open PowerShell in the `backend` folder:

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Start the frontend

Open a second terminal in the frontend folder:

```powershell
npm install
npm run dev
```

Open the local URL shown in the frontend terminal.

> Install Python and Node.js first if they are not already installed. If your backend entry file or frontend folder uses a different name, adjust the commands to match your project structure.

## 🔒 Privacy note

Avoid pasting your own passwords, bank details, or identity numbers into the analyzer. Check the app’s implementation for how submitted text is handled.

## 🎓 Project note

This is an educational prototype. Its results may be incomplete or incorrect and should not be treated as legal, financial, or employment advice.

---

<p align="center">
  Built to help job seekers look twice before they click.
</p>
