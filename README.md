# CI-Push SDK

A lightweight JavaScript SDK for pushing files to GitHub repositories via REST API. This SDK is designed to work both in Node.js and browser environments.

## Features

- **Simple API**: Single function to push files to GitHub
- **No dependencies**: Uses native fetch/XMLHttpRequest
- **Conflict handling**: Gracefully handles file conflicts
- **Dual environment**: Works in Node.js (v18+) and browsers
- **TypeScript ready**: Includes JSDoc type annotations

## Installation

```bash
npm install
```

## Quick Start

### Node.js Usage

```javascript
const { pushToGit } = require('./index.js');

async function uploadFile() {
  const result = await pushToGit(
    'path/to/file.txt',           // Path in the repository
    'Hello World!',               // File content
    {
      token: 'YOUR_GITHUB_TOKEN',  // GitHub Personal Access Token
      owner: 'your-username',      // Repository owner
      repo: 'your-repo',           // Repository name
      branch: 'main'               // Target branch (optional, defaults to 'main')
    }
  );

  if (result.success) {
    console.log('File uploaded successfully!');
  } else {
    console.log('Upload failed:', result.message);
  }
}

uploadFile();
```

### Browser Usage

```javascript
// The SDK is available globally in browsers as window.pushToGit
const fileContent = 'Hello from browser!';

pushToGit.pushToGitBrowser(
  'uploaded-from-browser.txt',
  fileContent,
  {
    token: 'YOUR_GITHUB_TOKEN',
    owner: 'your-username',
    repo: 'your-repo'
  },
  function(error, result) {
    if (error) {
      console.error('Error:', error);
    } else if (result.success) {
      console.log('Success:', result.message);
    } else {
      console.log('Failed:', result.message);
    }
  }
);
```

## API Reference

### pushToGit(path, fileContent, gitConfig)

Push a file to GitHub repository (Node.js version using fetch).

**Parameters:**
- `path` (string): The file path in the repository (e.g., "docs/readme.md")
- `fileContent` (string | Buffer): The content to upload
- `gitConfig` (object): Configuration object with:
  - `token` (string): GitHub Personal Access Token
  - `owner` (string): Repository owner (username or organization)
  - `repo` (string): Repository name
  - `branch` (string, optional): Target branch (default: 'main')

**Returns:** Promise that resolves to an object with:
- `success` (boolean): Whether the upload succeeded
- `message` (string): Success or error message
- `data` (object): GitHub API response (if successful) or error details

### pushToGitBrowser(path, fileContent, gitConfig, callback)

Push a file to GitHub repository (Browser version using XMLHttpRequest).

**Parameters:**
- `path` (string): The file path in the repository
- `fileContent` (string): The content to upload (string only for browser)
- `gitConfig` (object): Same as Node.js version
- `callback` (function): Callback function(error, result)

## Error Handling

The SDK handles several error cases:

1. **Success (201)**: File created/updated successfully
2. **Conflict (422)**: File already exists and cannot be overwritten
3. **Authentication errors**: Invalid or missing token
4. **Network errors**: Connection failures

Example error handling:

```javascript
if (result.success === false) {
  if (result.message.includes('already exists')) {
    console.log('File exists, creating with different name...');
    // Upload with a different filename
  } else {
    console.error('Upload failed:', result.message);
  }
}
```

## Testing

Run the test suite:

```bash
# Set your GitHub token (export for Unix, set for Windows)
export GITHUB_TOKEN=your_token_here

# Run tests
npm test
```

The test file (`test.js`) will:
1. Upload a text file
2. Upload a JSON file
3. Test conflict handling (attempting to upload the same file)

## Security Considerations

1. **Never commit tokens**: Use environment variables or secure secret management
2. **Token permissions**: Create tokens with minimal required permissions
3. **CORS**: Browser usage requires CORS to be enabled (use proxy or server-side implementation for production)

## Setup Checklist

### For CI-Push SDK:

1. [ ] Create GitHub account (if needed)
2. [ ] Generate Personal Access Token:
   - Go to GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Generate new token with `repo` scope (for private repos) or `public_repo` (for public repos)
3. [ ] Fork or clone the ci-push repository
4. [ ] Install dependencies: `npm install`
5. [ ] Run tests with your token to verify setup

### For CI Workflow Test Repository:

1. [ ] Fork the ci-workflow-test repository or create a new one
2. [ ] Add GitHub token as a repository secret:
   - Go to repo Settings → Secrets and variables → Actions
   - Add new repository secret: `GITHUB_TOKEN` (if needed for private repos)
3. [ ] Create the required directories (`input/`, `output/`)
4. [ ] Add files to `input/` to test the CI workflow

### For Using the SDK in Your Project:

1. [ ] Copy `index.js` to your project
2. [ ] Set up your GitHub token (as environment variable)
3. [ ] Call `pushToGit()` with appropriate parameters
4. [ ] Handle the response appropriately

## Examples

### Batch Upload

```javascript
const { pushToGit } = require('./index.js');

async function batchUpload() {
  const config = {
    token: process.env.GITHUB_TOKEN,
    owner: 'your-username',
    repo: 'your-repo'
  };

  const files = [
    { path: 'docs/file1.md', content: 'Content 1' },
    { path: 'docs/file2.md', content: 'Content 2' },
    { path: 'data/config.json', content: JSON.stringify({ key: 'value' }) }
  ];

  for (const file of files) {
    const result = await pushToGit(file.path, file.content, config);
    console.log(`${file.path}: ${result.success ? 'Success' : 'Failed'}`);
  }
}

batchUpload();
```

### Demo Integration

This SDK is part of a CI workflow system. When used with the CI workflow:
1. SDK pushes files to the `input/` directory of ci-workflow-test repository
2. GitHub Actions detects the push and triggers the processing workflow
3. The workflow processes files and outputs results to the `output/` directory

## Browser Limitations

When using in browser:
- Only string content is supported (not Buffer)
- XMLHttpRequest doesn't support all Node.js features
- CORS restrictions may require a proxy server

## License

MIT License - see LICENSE file for details