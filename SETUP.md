# Setup Guide for CI-Push Workflow

This guide will walk you through setting up both the CI-Push SDK and the CI workflow.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Setting up pushToGit SDK](#setting-up-push-to-git-sdk)
3. [Setting up CI Workflow](#setting-up-ci-workflow)
4. [Testing the Complete Flow](#testing-the-complete-flow)
5. [Troubleshooting](#troubleshooting)

## Prerequisites

- Node.js v18 or higher
- GitHub account
- Administrative access to your repositories

## Setting up pushToGit SDK

### 1. Clone or create the ci-push repository

```bash
git clone https://github.com/FurtherBank/ci-push.git
cd ci-push
```

### 2. Generate GitHub Personal Access Token

1. Go to GitHub Settings
2. Navigate to Developer settings → Personal access tokens → Tokens (classic)
3. Click "Generate new token"
4. Give it a descriptive name (e.g., "CI-Push SDK")
5. Select scopes:
   - For public repositories: Check `public_repo`
   - For private repositories: Check `repo` (all)
6. Click "Generate token"
7. **Copy the token immediately** (you won't see it again!)

### 3. Test the SDK locally

```bash
# Set your token as environment variable
export GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx

# Run the test suite
npm test
```

### 4. Use the SDK in your project

```javascript
const { pushToGit } = require('./index.js');

// Upload a file to the ci-workflow-test repository
const result = await pushToGit(
  'input/my-file.txt',
  'Hello CI Workflow!',
  {
    token: process.env.GITHUB_TOKEN,
    owner: 'FurtherBank',
    repo: 'ci-workflow-test'
  }
);
```

## Setting up CI Workflow

### 1. Create or fork the ci-workflow-test repository

Fork from: https://github.com/FurtherBank/ci-workflow-test.git

Or create a new repository with the following structure:
```
ci-workflow-test/
├── .github/
│   ├── workflows/
│   │   └── ci-process.yml
│   └── scripts/
│       └── process-files.js
├── input/      (created during setup)
└── output/     (created automatically)
```

### 2. Add the CI workflow files

Copy these files from the ci-push repository:
- `.github/workflows/ci-process.yml`
- `.github/scripts/process-files.js`

### 3. Configure repository settings

1. Go to Settings → Actions → General
2. Under "Workflow permissions", select "Read and write permissions"
3. Also check "Allow GitHub Actions to create and approve pull requests"

### 4. Add the workflow files to the repository

```bash
git add .
git commit -m "Add CI workflow files"
git push origin main
```

### 5. Create initial directories

Create empty directories that the workflow expects:
```bash
mkdir input output
touch input/.gitkeep output/.gitkeep
git add .
git commit -m "Add initial directories"
git push origin main
```

## Testing the Complete Flow

### 1. Run the demo script

```bash
# From ci-push directory
node demo-workflow.js
```

This will:
- Push 3 demo files to the input/ directory
- One of them will intentionally conflict (to test error handling)

### 2. Monitor the CI workflow

1. Go to your ci-workflow-test repository on GitHub
2. Click on the "Actions" tab
3. You should see a new workflow run starting
4. Click on it to see the logs

### 3. Check the results

After the workflow completes:
1. Look at the output/ directory in the repository
2. You should find:
   - Processed versions of your input files
   - Simple text copies
   - A processing summary JSON file

### 4. Verify the processing

The CI workflow will:
- Read files from input/
- Create processed versions with metadata
- Save a copy with timestamp
- Save a copy with same content
- Generate a summary

## Troubleshooting

### Common Issues

#### 1. "Bad credentials" error
- Your GitHub token is invalid or expired
- Generate a new token following the steps above

#### 2. "Repository not found" error
- Check that the repository name is correct
- Ensure you have write access to the repository

#### 3. Workflow not triggering
- Ensure you're pushing to the `main` branch
- Check that file is being pushed to the `input/` directory
- Verify workflow file exists in `.github/workflows/`

#### 4. CI fails during processing
- Check the Actions logs for specific error messages
- Ensure the `process-files.js` script has proper node version
- Verify directories exist and have write permissions

#### 5. Browser usage issues
- CORS errors are expected when calling GitHub API from browser
- Use a proxy server or implement server-side uploading

### Debugging Tips

1. **Enable debug logging**: Add console.log statements in the scripts
2. **Check network requests**: Use browser dev tools or network monitoring
3. **Test API directly**: Use curl to test GitHub API
4. **Validate token**: Ensure token has correct scopes

### Getting Help

If you encounter issues:
1. Check GitHub's API documentation
2. Verify all setup steps were followed
3. Ensure environment variables are set correctly
4. Check both repository and workflow permission settings

## Security Best Practices

1. **Never commit tokens** to code
2. **Use minimal token scopes** required
3. **Rotate tokens regularly**
4. **Use secrets management** for production
5. **Limit repository access** as needed
6. **Enable 2FA** on your GitHub account

## Production Considerations

1. **Rate limiting**: GitHub API has rate limits (5000 requests/hour for authenticated users)
2. **Error handling**: Implement retry logic for network failures
3. **Token rotation**: Set up automated token refresh
4. **Monitoring**: Track API usage and errors
5. **Backup strategy**: Don't rely solely on automated commits
6. **Branch protection**: Consider using pull requests for important changes

## Next Steps

1. Customize the processing script for your specific needs
2. Add more sophisticated error handling
3. Implement file validation
4. Add notification systems (Slack, email)
5. Set up monitoring and alerts
6. Consider using GitHub Apps instead of personal access tokens for production use

---

For questions or issues, please refer to the repository documentation or create an issue.