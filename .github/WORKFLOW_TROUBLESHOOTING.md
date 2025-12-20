# GitHub Actions Workflow Troubleshooting

## Common Issues and Solutions

### 1. "Build step is empty" Errors

**Cause**: The workflow was trying to commit/push when there were no changes to the stats.json file.

**Solution**: Added a check step that only commits and pushes if there are actual changes:
```yaml
- name: Check for changes
  id: check_changes
  run: |
    if git diff --quiet site/stats.json; then
      echo "changes=false" >> $GITHUB_OUTPUT
    else
      echo "changes=true" >> $GITHUB_OUTPUT
    fi
```

### 2. Missing GitHub Token

**Cause**: The `GH_TOKEN` secret is not set in your repository.

**Solution**: 
1. Go to your repository Settings → Secrets and variables → Actions
2. Add a new secret named `GH_TOKEN`
3. Use a GitHub Personal Access Token with `repo` and `read:org` permissions

### 3. Firebase Deployment Fails

**Cause**: The `FIREBASE_TOKEN` secret is not set.

**Solution**:
1. Run `firebase login:ci` locally to get a token
2. Add it as a secret named `FIREBASE_TOKEN` in your repository settings

### 4. Python Dependencies Not Found

**Cause**: Missing or incorrect requirements.txt file.

**Solution**: Ensure `backend/requirements.txt` includes all necessary packages:
```
requests
PyGithub
python-dotenv
pyyaml
```

## How to Test the Workflow

### Manual Trigger
1. Go to Actions tab in your GitHub repository
2. Select "Daily Data Sync" workflow
3. Click "Run workflow" button
4. Select the branch and click "Run workflow"

### Check Logs
1. Go to Actions tab
2. Click on the failed workflow run
3. Expand each step to see detailed logs
4. Look for error messages in red

## Required Secrets

Make sure these secrets are set in your repository:

| Secret Name | Description | How to Get |
|------------|-------------|------------|
| `GH_TOKEN` | GitHub Personal Access Token | Settings → Developer settings → Personal access tokens |
| `FIREBASE_TOKEN` | Firebase CI token | Run `firebase login:ci` |

## Workflow Behavior

- **Schedule**: Runs daily at 2:00 AM UTC
- **Manual**: Can be triggered manually from Actions tab
- **Conditional Steps**: Only commits/pushes/deploys if there are changes
- **Error Handling**: Logs failures and continues to notification step

## Next Steps if Still Failing

1. Check that `enhanced_sync.py` runs successfully locally:
   ```bash
   cd backend
   export GH_TOKEN=your_token_here
   export ORG_NAME=Talent-Index
   python enhanced_sync.py
   ```

2. Verify the output file is created:
   ```bash
   ls -la ../site/stats.json
   ```

3. Check GitHub Actions logs for specific error messages

4. Ensure your GitHub token has the correct permissions:
   - `repo` (full control of private repositories)
   - `read:org` (read organization data)
