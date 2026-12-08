# NexaCalc – Smart Calculator

**Smart Calculations. Simple Solutions.**

EdBytes Full Stack Development Internship – Milestone 5 (Final Task)

## Project Description

NexaCalc is a responsive, dark-themed calculator web application built with HTML5, CSS3, and Vanilla JavaScript. It provides core arithmetic operations (`+`, `−`, `×`, `÷`) with real-time input validation, division-by-zero protection, clean decimal formatting, one-click result copying, and a chronological calculation history panel.

## Objectives

- Build a clean, product-grade calculator interface without external frameworks or libraries.
- Implement reliable arithmetic operations with strict input validation and safe error handling.
- Provide an intuitive, accessible, and responsive layout across desktop, tablet, and mobile viewports.
- Maintain modular, readable, and well-commented HTML, CSS, and JavaScript files.

## Technologies Used

- **HTML5**: Semantic dashboard structure and accessible form controls.
- **CSS3**: CSS Grid, Flexbox, custom properties, responsive breakpoints, and subtle transitions.
- **Vanilla JavaScript (ES6+)**: Modular arithmetic functions, DOM manipulation, real-time validation, clipboard integration, and history state management.

## Features

- **Core Arithmetic Operations**: Addition (`+`), Subtraction (`−`), Multiplication (`×`), and Division (`÷`) with a live selected-operation indicator.
- **Real-Time Input Validation**: Validates numeric inputs as you type, supports positive, negative, and decimal numbers, and treats `0` as a valid number rather than an empty field.
- **Safe Error Handling**: Prevents empty submissions, blocks division by zero with a clear message, and guards against `NaN` or `Infinity`.
- **Clean Number Formatting**: Removes unnecessary trailing zeros and floating-point noise (e.g., `0.1 + 0.2 = 0.3`).
- **Keyboard Support**: Press `Enter` inside either input field to calculate immediately.
- **Copy Result**: One-click copy to clipboard with instant visual confirmation.
- **Calculation History**: Stores previous calculations with the latest result shown first, plus a **Clear History** action.
- **Reset Controls**: **Clear** button resets both inputs, validation states, operation selection, and result display.
- **Responsive Design**: Adapts cleanly to desktops, laptops, tablets, Android phones, and iPhones without horizontal scrolling.

## Project Folder Structure

```text
NexaCalc/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## Instructions to Run the Application

1. Download or clone the project folder `NexaCalc/`.
2. Open `NexaCalc/index.html` directly in any modern web browser (Chrome, Edge, Firefox, or Safari).
3. No build tools, package managers, or backend servers are required.

## Test Cases and Expected Results

| Test | Number 1 | Number 2 | Operation | Expected Result |
|---:|---:|---:|---|---:|
| 1 | 20 | 10 | Addition | 30 |
| 2 | 50 | 20 | Subtraction | 30 |
| 3 | 5 | 4 | Multiplication | 20 |
| 4 | 100 | 5 | Division | 20 |
| 5 | 25 | 0 | Division | Error: Cannot divide by zero |

Additional verified scenarios:
- Empty input validation (blocks calculation and shows field-level error).
- Decimal calculations (e.g., `0.1 + 0.2 = 0.3`, `12.50 × 2 = 25`).
- Negative numbers (e.g., `-15 + 5 = -10`).
- Clear functionality (resets inputs, errors, and result display).
- Calculation history (displays newest calculation first and clears via **Clear History**).
- Copy result (copies the displayed result to the clipboard).
- Mobile responsiveness (tested across narrow mobile and tablet viewports).

## Screenshots

> Add screenshots of the desktop and mobile views here after capturing them in your browser:
>
> - `screenshots/desktop-dashboard.png` – Desktop calculator & history view
> - `screenshots/mobile-view.png` – Mobile responsive layout
