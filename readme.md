# CAP Migration Guide

A web-based tool to help developers navigate migrations between different versions of the SAP Cloud Application Programming Model (CAP).

## Features

- **Version Selection**: Choose source and target versions using intuitive dropdowns
- **Comprehensive Migration Steps**: View all breaking changes, requirements, and enhancements between versions
- **Filtering**: Filter by category (Breaking Changes, Requirements, Enhancements)
- **Priority Indicators**: Visual badges showing severity levels (High, Medium, Low)
- **Action Required Tags**: Clearly marked items that require immediate action
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Direct References**: Links to official CAP documentation for detailed information

## Project Structure

```
upgradeTool/
├── index.html           # Main HTML page
├── styles.css          # Styling and layout
├── app.js              # JavaScript logic for filtering and display
├── migration-data.json # Migration data extracted from CAP release notes
├── server.js           # Simple Node.js server
├── package.json        # Project metadata and scripts
└── readme.md           # This file
```

## How to Run

### Option 1: Using the Local Server (Recommended)

Due to CORS restrictions in modern browsers, it's recommended to use the local server:

```bash
# Navigate to the project directory
cd upgradeTool

# Start the server
npm start
```

The application will be available at `http://localhost:3000`

### Option 2: Using Python's HTTP Server

If you have Python installed:

```bash
# Python 3
python3 -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

Then open `http://localhost:3000` in your browser.

### Option 3: Using VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html` and select "Open with Live Server"

## How to Use

1. **Open the Application**
   - Start the local server (see "How to Run" above)
   - Open http://localhost:3000 in your browser

2. **Select Versions**
   - Choose your current CAP version from the "Source Version" dropdown
   - Choose your target CAP version from the "Target Version" dropdown

3. **View Migration Steps**
   - Click "Show Migration Steps" button
   - Review all relevant migration items

4. **Filter Results**
   - Use the filter buttons to show only specific categories:
     - All: Shows all migration items
     - Breaking Changes: Changes that may break existing code
     - Requirements: Version requirements (Node.js, Java, etc.)
     - Enhancements: New features and improvements

## Migration Data

The migration data is sourced from official CAP release notes and includes:

- **Version Coverage**: CAP versions 4.0 through 9.0
- **Categories**:
  - Breaking Changes
  - Requirements
  - Enhancements
  
- **Information Provided**:
  - Title and description of each change
  - Severity level (High, Medium, Low)
  - Whether action is required
  - Step-by-step migration instructions
  - Links to official documentation

## Supported CAP Versions

Current coverage:
- CAP 4.0
- CAP 5.0
- CAP 6.0
- CAP 7.0 (Node.js and Java 2.0)
- CAP 8.0 (Node.js and Java 3.0)
- CAP 9.0 (Node.js and Java 4.0)

## Key Migration Highlights

### CAP 9.0
- Transactional Event Queues enabled by default
- Association to many without ON conditions
- $now is transaction time
- Removed hdbcds format
- Node.js 20 minimum required

### CAP 8.0
- New database services (GA)
- New protocol adapters (GA)
- Changed default service paths
- Lean draft sole implementation
- Node.js 18 required

### CAP 7.0
- Node.js 18 and Java 17 required
- cds-serve as start script
- Migrate to @sap/cds-mtxs
- Default string length changed
- New protocol-specific endpoints

## Development

To add more migration data:

1. Edit `migration-data.json`
2. Follow the existing data structure:
   ```json
   {
     "id": "unique-id",
     "sourceVersion": "8.0",
     "targetVersion": "9.0",
     "title": "Migration Title",
     "category": "Breaking Change",
     "severity": "high",
     "description": "Description text",
     "actionRequired": true,
     "steps": ["Step 1", "Step 2"],
     "references": ["https://..."]
   }
   ```

## Browser Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES6+ JavaScript support required
- Fetch API support required

## Future Enhancements

Potential improvements:
- Add search functionality
- Include Java-specific vs Node.js-specific filters
- Add export functionality (PDF, Markdown)
- Include code examples in migration steps
- Add estimation of migration effort
- Integration with package.json version detection

## Resources

- [CAP Documentation](https://cap.cloud.sap/docs/)
- [CAP Release Notes](https://cap.cloud.sap/docs/releases/)
- [CAP GitHub](https://github.com/SAP/cloud-cap-samples)

## License

This tool is provided as-is for helping with CAP migrations. All migration information is sourced from official SAP CAP documentation.

## Contributing

To contribute additional migration steps or improvements:
1. Review the CAP release notes
2. Add relevant migration information to `migration-data.json`
3. Test the changes in the web interface
4. Ensure links to official documentation are included
