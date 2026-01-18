const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Push a single file to GitHub repository
 * @param {string} path - File path in the repository
 * @param {string|Buffer} fileContent - File content to upload
 * @param {object} gitConfig - GitHub configuration
 * @param {string} gitConfig.token - GitHub Personal Access Token
 * @param {string} gitConfig.owner - Repository owner
 * @param {string} gitConfig.repo - Repository name
 * @param {string} gitConfig.branch - Target branch (default: 'main')
 * @returns {Promise<object>} - Upload result
 */
async function pushToGit(path, fileContent, gitConfig) {
  const {
    token,
    owner,
    repo,
    branch = 'main'
  } = gitConfig;

  // Convert content to base64
  let base64Content;
  if (typeof fileContent === 'string') {
    base64Content = Buffer.from(fileContent).toString('base64');
  } else if (fileContent instanceof Buffer) {
    base64Content = fileContent.toString('base64');
  } else {
    throw new Error('fileContent must be a string or Buffer');
  }

  // Build the API URL
  const url = `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}`;

  // Prepare the request body
  const body = {
    message: `Add ${path} via pushToGit`,
    content: base64Content,
    branch: branch
  };

  try {
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        'User-Agent': 'pushToGit-SDK'
      },
      body: JSON.stringify(body)
    });

    const responseData = await response.json();

    if (response.status === 201) {
      return {
        success: true,
        message: `Successfully uploaded ${path}`,
        data: responseData
      };
    } else if (response.status === 422) {
      return {
        success: false,
        message: `File ${path} already exists (conflict)`,
        data: responseData
      };
    } else {
      return {
        success: false,
        message: `Failed to upload ${path}: ${responseData.message}`,
        data: responseData
      };
    }
  } catch (error) {
    return {
      success: false,
      message: `Network or system error: ${error.message}`,
      error: error
    };
  }
}

// Browser-compatible version using XMLHttpRequest
function pushToGitBrowser(path, fileContent, gitConfig, callback) {
  const {
    token,
    owner,
    repo,
    branch = 'main'
  } = gitConfig;

  // Convert content to base64
  let base64Content;
  if (typeof fileContent === 'string') {
    base64Content = btoa(fileContent);
  } else {
    throw new Error('Browser version only supports string content');
  }

  // Build the API URL
  const url = `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}`;

  // Prepare the request body
  const body = JSON.stringify({
    message: `Add ${path} via pushToGit`,
    content: base64Content,
    branch: branch
  });

  const xhr = new XMLHttpRequest();
  xhr.open('PUT', url, true);
  xhr.setRequestHeader('Authorization', `Bearer ${token}`);
  xhr.setRequestHeader('Accept', 'application/vnd.github.v3+json');
  xhr.setRequestHeader('Content-Type', 'application/json');
  xhr.setRequestHeader('User-Agent', 'pushToGit-SDK');

  xhr.onreadystatechange = function() {
    if (xhr.readyState === 4) {
      try {
        const responseData = JSON.parse(xhr.responseText);

        if (xhr.status === 201) {
          callback(null, {
            success: true,
            message: `Successfully uploaded ${path}`,
            data: responseData
          });
        } else if (xhr.status === 422) {
          callback(null, {
            success: false,
            message: `File ${path} already exists (conflict)`,
            data: responseData
          });
        } else {
          callback(null, {
            success: false,
            message: `Failed to upload ${path}: ${responseData.message}`,
            data: responseData
          });
        }
      } catch (error) {
        callback({
          success: false,
          message: `Failed to parse response: ${error.message}`
        });
      }
    }
  };

  xhr.onerror = function() {
    callback({
      success: false,
      message: 'Network error occurred'
    });
  };

  xhr.send(body);
}

// Export for both Node.js and browser environments
if (typeof module !== 'undefined' && module.exports) {
  // Node.js environment
  module.exports = {
    pushToGit,
    pushToGitBrowser
  };
} else {
  // Browser environment
  window.pushToGit = {
    pushToGitBrowser
  };
}

// Example usage:
// Node.js:
// const { pushToGit } = require('./index.js');
// await pushToGit('test.txt', 'Hello World!', {
//   token: 'YOUR_GITHUB_TOKEN',
//   owner: 'your-username',
//   repo: 'your-repo'
// });
//
// Browser:
// pushToGit.pushToGitBrowser('test.txt', 'Hello World!', {
//   token: 'YOUR_GITHUB_TOKEN',
//   owner: 'your-username',
//   repo: 'your-repo'
// }, (error, result) => {
//   console.log(error, result);
// });