# cyberEdu

**Open-source cybersecurity training platform.** The interface and most content are in Vietnamese. [Tiếng Việt](README.md)

- `platform/`: courses, classes, roadmaps, practice exams, flashcards, simulated terminal labs, CTF, documents, discussion and leaderboards.
- `cyber-range/`: a real-time, fully simulated Red Team vs Blue Team tournament with four scenarios (DoS, SSH brute force, phishing, ransomware).

Two courses are included: **Ethical Hacking** (21 modules, 500 questions) and **Proactive Defense** (20 modules, 410 questions).

## Quick start

Requires Docker with Compose v2.

```sh
git clone https://github.com/hillnguyen528/cyberEdu.git
cd cyberEdu
./setup.sh
docker compose up -d --build
docker compose logs platform    # temporary admin password
```

Open http://localhost:3000 (platform) and http://localhost:3001 (Cyber Range). Sign in as `admin`, set a new password, then create a class and share its code with students.

Answers and flags are public because they ship with the source. Replace them before using cyberEdu for graded assessment.

Licensed under [MIT](LICENSE). cyberEdu is independent and not affiliated with any certification body. Only test systems you are authorized to test.
