const { pushToGit } = require('./index.js');

/**
 * Demo script to use pushToGit SDK
 */
async function demo() {
  console.log('🚀 Starting pushToGit demo...\n');

  const gitConfig = {
    token: process.env.GITHUB_TOKEN || 'YOUR_GITHUB_TOKEN_HERE',
    owner: 'FurtherBank', // TODO: Update to your GitHub username
    repo: 'ci-workflow-test',
    branch: 'main'
  };

  if (gitConfig.token === 'YOUR_GITHUB_TOKEN_HERE') {
    console.error('❌ Please set GITHUB_TOKEN environment variable');
    console.log('Example: export GITHUB_TOKEN=your_token_here');
    return;
  }

  try {
    // Example: Push a file to trigger CI workflow
    console.log('📄 Pushing test file to ci-workflow-test...');
    const content = `# CI Push Demo
This file was pushed on ${new Date().toUTCString()} using the pushToGit SDK.

The CI workflow should automatically process this file and create output in the output/ directory.
`;

    const result = await pushToGit('input/demo-file-' + Date.now() + '.md', content, gitConfig);
    console.log(result.success ? '✅ Success' : '❌ Failed');
    console.log(`Message: ${result.message}`);

  } catch (error) {
    console.error('❌ Error during demo:', error);
  }
}

if (require.main === module) {
  demo();
}