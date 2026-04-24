# SRM Full Stack Challenge – Hierarchy Inspector

A web application to process and visualize hierarchical relationships from edge-list input, built for the Bajaj Finserv Health Limited (BFHL) assignment.

## Features
- Accepts edge relationships (e.g., `A->B`) as input
- Detects and displays:
  - Hierarchies (trees)
  - Cycles
  - Duplicate edges
  - Invalid entries
- Visualizes trees and provides summary statistics
- Fully tested with edge cases

## Getting Started

### Prerequisites
- Node.js (v18 or above)

### Installation
```bash
npm install
```

### Running the Application
```bash
npm start
```
Visit [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests
```bash
npm test
```

## API
- **POST** `/bfhl`
  - **Body:** `{ "data": ["A->B", "B->C", ...] }`
  - **Returns:** JSON with hierarchy, cycles, duplicates, invalid entries, and summary

## Project Structure
```
public/         # Frontend (HTML, CSS, JS)
src/            # Backend logic (processor.js)
tests/          # Automated tests
server.js       # Node.js server
package.json    # Project metadata
```

## Author
- Name: Saanvi Patnaik


