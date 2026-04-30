# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Google Apps Script (GAS) project. Scripts are written in JavaScript (`.gs` or `.js`) and deployed via [clasp](https://github.com/google/clasp), the CLI tool for Google Apps Script.

## Development Commands

```bash
# Install clasp globally (one-time setup)
npm install -g @google/clasp

# Login to Google account
clasp login

# Push local code to Google Apps Script
clasp push

# Pull latest code from Google Apps Script
clasp pull

# Open the script in the browser editor
clasp open

# Deploy a new version
clasp deploy
```

## Git Rules

**Every code change must be committed and pushed to GitHub immediately.**

```bash
git add .
git commit -m "<description of change>"
git push origin main
```

- Commit after every meaningful change — do not batch unrelated changes into one commit.
- Write commit messages in Japanese or English, clearly describing what changed and why.
- Never leave uncommitted changes when finishing a task.

## Project Structure

```
appsscript.json   # GAS manifest (scopes, runtime version, etc.)
.clasp.json       # clasp config (scriptId, rootDir)
*.gs / *.js       # Script files pushed to GAS
```
