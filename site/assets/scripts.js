// Load and display dashboard data
let allData = null;

// Format numbers
function formatNumber(num) {
  return num.toLocaleString();
}

// Format date
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return date.toLocaleDateString();
}

// Load data from stats.json
async function loadData() {
  try {
    console.log('Loading stats.json...');
    const response = await fetch('stats.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    allData = await response.json();
    console.log('Data loaded:', allData);
    
    if (!allData || !allData.repos) {
      throw new Error('Invalid data structure');
    }
    
    displayData(allData);
    
    // Update last updated time
    const lastUpdated = new Date(allData.generated_at);
    document.getElementById('last-updated').textContent = lastUpdated.toLocaleString();
    
    console.log('Dashboard loaded successfully');
  } catch (error) {
    console.error('Error loading data:', error);
    document.getElementById('repos-table').innerHTML = 
      `<tr><td colspan="6" class="loading">Error: ${error.message}. Please check the console.</td></tr>`;
    document.getElementById('contributors-list').innerHTML = 
      `<div class="loading">Error loading contributors</div>`;
  }
}

// Display all data
function displayData(data) {
  // Update quick stats
  const totalRepos = data.repos.length;
  const totalCommits = data.repos.reduce((sum, r) => sum + (r.commits_count || 0), 0);
  const activeRepos = data.repos.filter(r => (r.commits_count || 0) > 0).length;
  
  const allContributors = new Set();
  data.repos.forEach(r => {
    (r.contributors || []).forEach(c => allContributors.add(c.login));
  });
  
  document.getElementById('total-repos').textContent = formatNumber(totalRepos);
  document.getElementById('active-contributors').textContent = formatNumber(allContributors.size);
  document.getElementById('total-commits').textContent = formatNumber(totalCommits);
  document.getElementById('active-projects').textContent = formatNumber(activeRepos);
  
  // Display repositories
  displayRepositories(data.repos);
  
  // Display contributors
  const contributors = data.leaderboards?.top_contributors_30d || data.leaderboards?.top_contributors || [];
  displayContributors(contributors);
}

// Display repositories table
function displayRepositories(repos) {
  const tbody = document.getElementById('repos-table');
  
  if (!repos || repos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="loading">No repositories found</td></tr>';
    return;
  }
  
  // Sort by commits (descending)
  const sortedRepos = [...repos].sort((a, b) => (b.commits_count || 0) - (a.commits_count || 0));
  
  // Take top 10
  const topRepos = sortedRepos.slice(0, 10);
  
  tbody.innerHTML = topRepos.map((repo, index) => {
    const topContributors = (repo.contributors || [])
      .slice(0, 3)
      .map(c => `<a href="https://github.com/${c.login}" target="_blank">${c.login}</a>`)
      .join(', ') || '-';
    
    return `
      <tr>
        <td>${index + 1}</td>
        <td><a href="https://github.com/${repo.full}" target="_blank">${repo.name}</a></td>
        <td>${repo.track || 'other'}</td>
        <td>${formatNumber(repo.commits_count || 0)}</td>
        <td>${topContributors}</td>
        <td>${formatDate(repo.last_commit_at)}</td>
      </tr>
    `;
  }).join('');
}

// Display contributors
function displayContributors(contributors) {
  const container = document.getElementById('contributors-list');
  
  if (!contributors || contributors.length === 0) {
    container.innerHTML = '<div class="loading">No contributors found</div>';
    return;
  }
  
  // Take top 10
  const topContributors = contributors.slice(0, 10);
  
  container.innerHTML = topContributors.map(contributor => `
    <div class="contributor-card">
      <img 
        src="https://github.com/${contributor.login}.png" 
        alt="${contributor.login}"
        class="contributor-avatar"
        onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2248%22 height=%2248%22%3E%3Crect fill=%22%2321262d%22 width=%2248%22 height=%2248%22/%3E%3C/svg%3E'"
      >
      <div class="contributor-info">
        <div class="contributor-name">
          <a href="https://github.com/${contributor.login}" target="_blank">@${contributor.login}</a>
        </div>
        <div class="contributor-commits">${formatNumber(contributor.commits)} commits</div>
      </div>
    </div>
  `).join('');
}

// Search functionality
function setupSearch() {
  const searchInput = document.getElementById('search-repos');
  const timeFilter = document.getElementById('time-filter');
  
  searchInput.addEventListener('input', filterRepositories);
  timeFilter.addEventListener('change', filterRepositories);
  document.getElementById('filter-btn').addEventListener('click', filterRepositories);
}

// Filter repositories
function filterRepositories() {
  if (!allData) return;
  
  const searchTerm = document.getElementById('search-repos').value.toLowerCase();
  
  let filtered = allData.repos;
  
  // Apply search filter
  if (searchTerm) {
    filtered = filtered.filter(repo => {
      const nameMatch = repo.name.toLowerCase().includes(searchTerm);
      const trackMatch = (repo.track || '').toLowerCase().includes(searchTerm);
      const contributorMatch = (repo.contributors || []).some(c => 
        c.login.toLowerCase().includes(searchTerm)
      );
      return nameMatch || trackMatch || contributorMatch;
    });
  }
  
  displayRepositories(filtered);
}

// Theme toggle
function setupTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
  });
  
  // Load saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupSearch();
  setupTheme();
});
