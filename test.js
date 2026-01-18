const { pushToGit } = require('./index.js');

async function testPushToGit() {
  console.log('Testing pushToGit SDK...\n');

  // Test configuration - user needs to fill in their details
  const gitConfig = {
    token: process.env.GITHUB_TOKEN || 'YOUR_GITHUB_TOKEN_HERE', // TODO: Add your GitHub token
    owner: 'FurtherBank', // TODO: Update to your GitHub username/organization
    repo: 'ci-workflow-test', // This will use the test repository
    branch: 'main'
  };

  // Check if token is placeholder
  if (gitConfig.token === 'YOUR_GITHUB_TOKEN_HERE') {
    console.log('⚠️  Please set GITHUB_TOKEN environment variable or update the token in test.js');
    console.log('You can get a token from: https://github.com/settings/tokens');
    console.log('Required scopes: repo (for private repos) or public_repo (for public repos)\n');
    return;
  }

  try {
    // Test 1: Upload a text file
    console.log('Test 1: Uploading text file...');
    const result1 = await pushToGit('test-files/hello.txt', 'Hello World!\nThis is a test file.', gitConfig);
    console.log('Result:', result1.success ? '✅ Success' : '❌ Failed');
    console.log('Message:', result1.message);
    if (!result1.success) {
      console.log('Error data:', result1.data);
    }
    console.log();

    // Test 2: Upload a JSON file
    console.log('Test 2: Uploading JSON file...');
    const jsonContent = JSON.stringify({
      timestamp: new Date().toISOString(),
      message: 'This is a test JSON file'
    }, null, 2);
    const result2 = await pushToGit('test-files/data.json', jsonContent, gitConfig);
    console.log('Result:', result2.success ? '✅ Success' : '❌ Failed');
    console.log('Message:', result2.message);
    if (!result2.success) {
      console.log('Error data:', result2.data);
    }
    console.log();

    // Test 3: Upload same file again (should conflict)
    console.log('Test 3: Uploading duplicate file (should conflict)...');
    const result3 = await pushToGit('test-files/hello.txt', 'This should conflict!', gitConfig);
    console.log('Result:', result3.success ? '✅ Success' : '❌ Failed (expected)');
    console.log('Message:', result3.message);
    console.log();

    console.log('✅ All tests completed!');

  } catch (error) {
    console.error('❌ Error during testing:', error);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testPushToGit();
}