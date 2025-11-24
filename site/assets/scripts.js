// Enhanced Talent Index Dashboard
// Features: Advanced filtering, charts, export, mobile optimization

let allData = null;
let filteredData = null;
let charts = {};

// ===== UTILITY FUNCTIONS =====

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString();
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function showLoading(show = true) {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) {
    if (show) {
      overlay.classList.remove('hidden');
    } else {
      setTimeout(() => overlay.classList.add('hidden'), 500);
    }
  }
}

// ===== DATA LOADING =====

async function loadData() {
  try {
    showLoading(true);
    console.log('Loading stats.json...');
    
    const response = await fetch('stats.json');
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    allData = await response.json();
    filteredData = allData.repos;
    
    console.log('Data loaded:', allData);
    
    // Update UI
    updateQuickStats();
    populateLanguageFilter();
    createCharts();
    displayRepositories(filteredData);
    displayContributors();
    
    // Initialize WOW features
    if (typeof initializeWowFeatures === 'function') {
      initializeWowFeatures(allData);
    }
    
    // Update last updated time
    const lastUpdated = new Date(allData.generated_at);
    document.getElementById('last-updated').textContent = lastUpdated.toLocaleString();
    
    showLoading(false);
    console.log('Dashboard loaded successfully');
  } catch (error) {
    console.error('Error loading data:', error);
    showLoading(false);
    alert('Failed to load dashboard data. Please refresh the page.');
  }
}

// ===== QUICK STATS =====

function updateQuickStats() {
  const repos = allData.repos;
  const totalRepos = allData.repos_total || repos.length;
  const totalCommits = allData.total_commits || repos.reduce((sum, r) => sum + (r.commits_count || 0), 0);
  const activeRepos = allData.active_repos || repos.filter(r => (r.commits_count || 0) > 0).length;
  
  // Get all unique contributors
  const allContributors = new Set();
  repos.forEach(r => {
    (r.contributors || []).forEach(c => allContributors.add(c.login));
  });
  
  // Calculate top language from language_stats if available
  let topLanguage = 'N/A';
  if (allData.language_stats) {
    const sortedLangs = Object.entries(allData.language_stats)
      .sort((a, b) => b[1].bytes - a[1].bytes);
    topLanguage = sortedLangs[0]?.[0] || 'N/A';
  } else {
    // Fallback to counting from repos
    const languages = {};
    repos.forEach(r => {
      const lang = r.language || 'Unknown';
      languages[lang] = (languages[lang] || 0) + 1;
    });
    topLanguage = Object.entries(languages)
      .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';
  }
  
  // Calculate average commits per repo
  const avgCommits = activeRepos > 0 ? Math.round(totalCommits / activeRepos) : 0;
  
  // Get org members count (developer density)
  const orgMembers = allData.org_members || allContributors.size;
  
  // Update DOM
  document.getElementById('total-repos').textContent = formatNumber(totalRepos);
  document.getElementById('active-contributors').textContent = formatNumber(allContributors.size);
  document.getElementById('total-commits').textContent = formatNumber(totalCommits);
  document.getElementById('active-projects').textContent = formatNumber(activeRepos);
  document.getElementById('top-language').textContent = topLanguage;
  document.getElementById('avg-commits').textContent = formatNumber(avgCommits);
  
  // Update org members if element exists
  const orgMembersEl = document.getElementById('org-members');
  if (orgMembersEl) {
    orgMembersEl.textContent = formatNumber(orgMembers);
  }
  
  // Update hero stats
  const heroRepos = document.getElementById('hero-repos');
  const heroContributors = document.getElementById('hero-contributors');
  const heroCommits = document.getElementById('hero-commits');
  
  if (heroRepos) {
    heroRepos.setAttribute('data-count', totalRepos);
    heroRepos.textContent = formatNumber(totalRepos);
  }
  if (heroContributors) {
    heroContributors.setAttribute('data-count', allContributors.size);
    heroContributors.textContent = formatNumber(allContributors.size);
  }
  if (heroCommits) {
    heroCommits.setAttribute('data-count', totalCommits);
    heroCommits.textContent = formatNumber(totalCommits);
  }
}

// ===== CHARTS =====

function createCharts() {
  createLanguageChart();
  createActivityTimeline();
}

function createLanguageChart() {
  const ctx = document.getElementById('language-chart');
  if (!ctx) return;
  
  // Use language_stats if available, otherwise count from repos
  let languages = {};
  if (allData.language_stats) {
    // Use bytes of code for more accurate representation
    languages = Object.fromEntries(
      Object.entries(allData.language_stats).map(([lang, stats]) => [lang, stats.bytes])
    );
  } else {
    // Fallback to counting repos
    allData.repos.forEach(r => {
      const lang = r.language || 'Unknown';
      languages[lang] = (languages[lang] || 0) + 1;
    });
  }
  
  // Get top 8 languages
  const sortedLangs = Object.entries(languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  
  const labels = sortedLangs.map(l => l[0]);
  const data = sortedLangs.map(l => l[1]);
  
  const colors = [
    '#58a6ff', '#3fb950', '#d29922', '#f85149',
    '#a371f7', '#ff7b72', '#79c0ff', '#ffa657'
  ];
  
  charts.language = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: colors,
        borderColor: '#0d1117',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: '#c9d1d9',
            padding: 10,
            font: { size: 11 }
          }
        },
        tooltip: {
          backgroundColor: '#161b22',
          titleColor: '#c9d1d9',
          bodyColor: '#c9d1d9',
          borderColor: '#30363d',
          borderWidth: 1,
          padding: 10,
          callbacks: {
            label: function(context) {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((context.parsed / total) * 100).toFixed(1);
              const label = context.label;
              
              // Show bytes or repo count
              if (allData.language_stats) {
                const bytes = context.parsed;
                const kb = (bytes / 1024).toFixed(1);
                return `${label}: ${kb} KB (${percentage}%)`;
              } else {
                return `${label}: ${context.parsed} repos (${percentage}%)`;
              }
            }
          }
        }
      }
    }
  });
}

function createActivityTimeline() {
  const ctx = document.getElementById('activity-timeline');
  if (!ctx) return;
  
  // Get top 10 repos by commits
  const topRepos = [...allData.repos]
    .sort((a, b) => (b.commits_count || 0) - (a.commits_count || 0))
    .slice(0, 10);
  
  const labels = topRepos.map(r => r.name.length > 20 ? r.name.substring(0, 20) + '...' : r.name);
  const data = topRepos.map(r => r.commits_count || 0);
  
  charts.activity = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Commits',
        data: data,
        backgroundColor: 'rgba(88, 166, 255, 0.7)',
        borderColor: '#58a6ff',
        borderWidth: 1,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#161b22',
          titleColor: '#c9d1d9',
          bodyColor: '#c9d1d9',
          borderColor: '#30363d',
          borderWidth: 1,
          padding: 10
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#30363d' },
          ticks: { color: '#8b949e' }
        },
        x: {
          grid: { display: false },
          ticks: { 
            color: '#8b949e',
            maxRotation: 45,
            minRotation: 45
          }
        }
      }
    }
  });
}

// ===== FILTERS =====

function populateLanguageFilter() {
  const languages = new Set();
  allData.repos.forEach(r => {
    if (r.language) languages.add(r.language);
  });
  
  const select = document.getElementById('language-filter');
  const sorted = Array.from(languages).sort();
  
  sorted.forEach(lang => {
    const option = document.createElement('option');
    option.value = lang;
    option.textContent = lang;
    select.appendChild(option);
  });
}

function applyFilters() {
  const searchTerm = document.getElementById('search-repos').value.toLowerCase();
  const language = document.getElementById('language-filter').value;
  const sortBy = document.getElementById('sort-by').value;
  
  // Filter
  filteredData = allData.repos.filter(repo => {
    const matchesSearch = !searchTerm || 
      repo.name.toLowerCase().includes(searchTerm) ||
      (repo.track || '').toLowerCase().includes(searchTerm) ||
      (repo.contributors || []).some(c => c.login.toLowerCase().includes(searchTerm));
    
    const matchesLanguage = language === 'all' || repo.language === language;
    
    return matchesSearch && matchesLanguage;
  });
  
  // Sort
  switch(sortBy) {
    case 'commits':
      filteredData.sort((a, b) => (b.commits_count || 0) - (a.commits_count || 0));
      break;
    case 'recent':
      filteredData.sort((a, b) => new Date(b.last_commit_at) - new Date(a.last_commit_at));
      break;
    case 'name':
      filteredData.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'contributors':
      filteredData.sort((a, b) => (b.contributors?.length || 0) - (a.contributors?.length || 0));
      break;
    case 'stars':
      filteredData.sort((a, b) => (b.stars || 0) - (a.stars || 0));
      break;
  }
  
  // Update results count
  document.getElementById('results-count').textContent = 
    `Showing ${filteredData.length} of ${allData.repos.length} repositories`;
  
  displayRepositories(filteredData);
}

function clearFilters() {
  document.getElementById('search-repos').value = '';
  document.getElementById('language-filter').value = 'all';
  document.getElementById('sort-by').value = 'commits';
  filteredData = allData.repos;
  applyFilters();
}

// ===== DISPLAY FUNCTIONS =====

function displayRepositories(repos) {
  const tbody = document.getElementById('repos-table');
  
  if (!repos || repos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="loading">No repositories found</td></tr>';
    return;
  }
  
  tbody.innerHTML = repos.map((repo, index) => {
    const topContributors = (repo.contributors || [])
      .slice(0, 2)
      .map(c => `<a href="https://github.com/${c.login}" target="_blank">${c.login}</a>`)
      .join(', ') || '-';
    
    const contributorCount = repo.contributors?.length || 0;
    const moreText = contributorCount > 2 ? ` +${contributorCount - 2}` : '';
    
    // Show primary language with tooltip for all languages
    let languageDisplay = repo.language || '-';
    if (repo.languages && Object.keys(repo.languages).length > 1) {
      const allLangs = Object.keys(repo.languages).join(', ');
      languageDisplay = `<span title="${allLangs}">${repo.language} +${Object.keys(repo.languages).length - 1}</span>`;
    }
    
    return `
      <tr>
        <td>${index + 1}</td>
        <td><a href="https://github.com/${repo.full}" target="_blank">${repo.name}</a></td>
        <td>${languageDisplay}</td>
        <td>${repo.track || 'other'}</td>
        <td>${formatNumber(repo.commits_count || 0)}</td>
        <td>${topContributors}${moreText}</td>
        <td>⭐ ${repo.stars || 0}</td>
        <td>${formatDate(repo.last_commit_at)}</td>
      </tr>
    `;
  }).join('');
  
  // Update cards view if visible
  const cardsView = document.getElementById('cards-view');
  if (cardsView && cardsView.style.display !== 'none' && typeof RepositoryCardsView !== 'undefined') {
    new RepositoryCardsView('cards-view', repos);
  }
}

function displayContributors() {
  const container = document.getElementById('contributors-list');
  const contributors = allData.leaderboards?.top_contributors_30d || [];
  
  if (!contributors || contributors.length === 0) {
    container.innerHTML = '<div class="loading">No contributors found</div>';
    return;
  }
  
  const topContributors = contributors.slice(0, 12);
  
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

// ===== EXPORT FUNCTIONS =====

function exportToCSV() {
  const data = filteredData || allData.repos;
  
  // CSV headers
  let csv = 'Repository,Language,Track,Commits,Contributors,Last Activity\n';
  
  // CSV rows
  data.forEach(repo => {
    const contributors = (repo.contributors || []).map(c => c.login).join(';');
    csv += `"${repo.name}","${repo.language || ''}","${repo.track || ''}",${repo.commits_count || 0},"${contributors}","${repo.last_commit_at}"\n`;
  });
  
  // Download
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `talent-index-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
}

function exportToPDF() {
  // Simple text-based PDF export
  const data = filteredData || allData.repos;
  const topRepos = data.slice(0, 20);
  
  let content = 'TALENT INDEX KENYA - DASHBOARD REPORT\n\n';
  content += `Generated: ${new Date().toLocaleString()}\n\n`;
  content += `Total Repositories: ${allData.repos.length}\n`;
  content += `Total Commits: ${allData.repos.reduce((s, r) => s + (r.commits_count || 0), 0)}\n\n`;
  content += 'TOP 20 REPOSITORIES:\n\n';
  
  topRepos.forEach((repo, i) => {
    content += `${i + 1}. ${repo.name}\n`;
    content += `   Language: ${repo.language || 'N/A'} | Commits: ${repo.commits_count || 0}\n`;
    content += `   ${repo.full}\n\n`;
  });
  
  // Create downloadable text file (simplified PDF alternative)
  const blob = new Blob([content], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `talent-index-report-${new Date().toISOString().split('T')[0]}.txt`;
  a.click();
  window.URL.revokeObjectURL(url);
}

// ===== THEME TOGGLE =====

function setupTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  
  function updateTheme(animate = false) {
    const isLight = document.body.classList.contains('light-theme');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    
    // Add animation class
    if (animate) {
      themeToggle.classList.add('toggling');
      setTimeout(() => themeToggle.classList.remove('toggling'), 500);
    }
    
    // Update charts
    if (charts.language) {
      const textColor = isLight ? '#24292f' : '#c9d1d9';
      charts.language.options.plugins.legend.labels.color = textColor;
      charts.language.update();
    }
    if (charts.activity) {
      const textColor = isLight ? '#24292f' : '#c9d1d9';
      const gridColor = isLight ? '#d0d7de' : '#30363d';
      charts.activity.options.scales.y.ticks.color = textColor;
      charts.activity.options.scales.x.ticks.color = textColor;
      charts.activity.options.scales.y.grid.color = gridColor;
      charts.activity.update();
    }
  }
  
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    updateTheme(true);
  });
  
  // Load saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }
  updateTheme(false);
}

// ===== COUNTY MAP INTEGRATION =====

function initializeCountyMap() {
  if (typeof calculateCountyStats === 'undefined' || typeof createKenyaMap === 'undefined') {
    console.warn('County map functions not loaded');
    return;
  }
  
  const countyStats = calculateCountyStats(allData.repos);
  createKenyaMap('kenya-map', countyStats);
  
  // County sort handler
  const countySort = document.getElementById('county-sort');
  if (countySort) {
    countySort.addEventListener('change', () => {
      const sortBy = countySort.value;
      const sortedStats = Object.values(countyStats).sort((a, b) => {
        if (sortBy === 'developers') return b.developerCount - a.developerCount;
        if (sortBy === 'commits') return b.commits - a.commits;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return 0;
      });
      
      // Recreate map with sorted data
      const sortedObj = {};
      sortedStats.forEach(county => {
        sortedObj[county.name] = county;
      });
      createKenyaMap('kenya-map', sortedObj);
    });
  }
}

// ===== TIME-BASED FILTERING =====

function applyTimeFilter() {
  const timeFilter = document.getElementById('time-filter');
  if (!timeFilter) return;
  
  const days = parseInt(timeFilter.value);
  if (days === 'all' || isNaN(days)) return;
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  filteredData = filteredData.filter(repo => {
    if (!repo.last_commit_at) return false;
    const repoDate = new Date(repo.last_commit_at);
    return repoDate >= cutoffDate;
  });
}

// ===== CONTRIBUTOR FILTERING =====

function setupContributorFilter() {
  const contributorFilter = document.getElementById('contributor-filter');
  if (!contributorFilter) return;
  
  contributorFilter.addEventListener('change', () => {
    displayContributors();
  });
}

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', () => {
  // Load data
  loadData().then(() => {
    // Initialize county map after data loads
    initializeCountyMap();
  });
  
  // Setup theme
  setupTheme();
  
  // Event listeners
  document.getElementById('search-repos').addEventListener('input', applyFilters);
  document.getElementById('language-filter').addEventListener('change', applyFilters);
  document.getElementById('time-filter').addEventListener('change', applyFilters);
  document.getElementById('sort-by').addEventListener('change', applyFilters);
  document.getElementById('clear-filters').addEventListener('click', clearFilters);
  document.getElementById('export-csv').addEventListener('click', exportToCSV);
  document.getElementById('export-pdf').addEventListener('click', exportToPDF);
  
  // Setup contributor filter
  setupContributorFilter();
  
  console.log('Dashboard initialized');
});


// ===== MODAL FUNCTIONS =====

function closeModal() {
  const modal = document.getElementById('detailModal');
  modal.classList.remove('show');
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

function openModal(title, content) {
  const modal = document.getElementById('detailModal');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = content;
  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('show'), 10);
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
  const modal = document.getElementById('detailModal');
  if (e.target === modal) {
    closeModal();
  }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
  }
});

function showReposModal() {
  if (!allData) return;
  
  const repos = allData.repos.slice(0, 50); // Top 50
  const content = `
    <p>Showing top 50 repositories by activity</p>
    <ul class="modal-list">
      ${repos.map(repo => `
        <li class="modal-list-item">
          <div>
            <a href="https://github.com/${repo.full}" target="_blank"><strong>${repo.name}</strong></a>
            <div style="font-size: 13px; color: var(--text-secondary); margin-top: 6px;">
              ${repo.language || 'No language'} • ${repo.commits_count || 0} commits
            </div>
          </div>
          <span class="badge">${repo.track || 'other'}</span>
        </li>
      `).join('')}
    </ul>
    <p style="margin-top: 20px; text-align: center; padding-top: 20px; border-top: 1px solid var(--border-light);">
      <a href="https://github.com/orgs/Talent-Index/repositories" target="_blank" style="color: var(--accent); font-weight: 500;">
        View all ${allData.repos_total} repositories on GitHub →
      </a>
    </p>
  `;
  
  openModal('All Repositories', content);
}

function showContributorsModal() {
  if (!allData) return;
  
  const contributors = allData.leaderboards?.top_contributors_30d || [];
  const content = `
    <p>Top contributors in the last 30 days</p>
    <ul class="modal-list">
      ${contributors.map((contrib, index) => `
        <li class="modal-list-item">
          <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
            <span style="font-weight: 600; color: var(--text-secondary); min-width: 30px;">#${index + 1}</span>
            <img src="https://github.com/${contrib.login}.png" 
                 alt="${contrib.login}" 
                 style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--border-light);"
                 onerror="this.style.display='none'">
            <a href="https://github.com/${contrib.login}" target="_blank"><strong>${contrib.login}</strong></a>
          </div>
          <div style="text-align: right;">
            <div class="badge">${contrib.commits} commits</div>
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">
              ${contrib.repos_count || 0} repos
            </div>
          </div>
        </li>
      `).join('')}
    </ul>
    <p style="margin-top: 20px; text-align: center; padding-top: 20px; border-top: 1px solid var(--border-light);">
      <a href="https://github.com/orgs/Talent-Index/people" target="_blank" style="color: var(--accent); font-weight: 500;">
        View all contributors on GitHub →
      </a>
    </p>
  `;
  
  openModal('Active Contributors', content);
}

function showCommitsModal() {
  if (!allData) return;
  
  const topRepos = allData.leaderboards?.top_repos_30d || [];
  const totalCommits = allData.total_commits || 0;
  
  const content = `
    <p style="font-size: 16px;">Total commits in the last 30 days: <strong style="color: var(--accent);">${formatNumber(totalCommits)}</strong></p>
    <h3 style="margin-top: 28px; margin-bottom: 16px; color: var(--text-primary); font-size: 18px; font-weight: 600;">Top Repositories by Commits</h3>
    <ul class="modal-list">
      ${topRepos.map((repo, index) => `
        <li class="modal-list-item">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-weight: 600; color: var(--text-secondary); min-width: 30px;">#${index + 1}</span>
            <a href="https://github.com/Talent-Index/${repo.repo}" target="_blank"><strong>${repo.repo}</strong></a>
          </div>
          <span class="badge">${repo.commits} commits</span>
        </li>
      `).join('')}
    </ul>
  `;
  
  openModal('Commit Activity', content);
}

function showActiveProjectsModal() {
  if (!allData) return;
  
  const activeRepos = allData.repos
    .filter(r => r.commits_count > 0)
    .sort((a, b) => b.commits_count - a.commits_count)
    .slice(0, 30);
  
  const content = `
    <p>Projects with activity in the last 30 days</p>
    <ul class="modal-list">
      ${activeRepos.map(repo => `
        <li class="modal-list-item">
          <div>
            <a href="https://github.com/${repo.full}" target="_blank"><strong>${repo.name}</strong></a>
            <div style="font-size: 13px; color: var(--text-secondary); margin-top: 6px;">
              ${repo.contributors?.length || 0} contributors • Last: ${formatDate(repo.last_commit_at)}
            </div>
          </div>
          <span class="badge">${repo.commits_count} commits</span>
        </li>
      `).join('')}
    </ul>
  `;
  
  openModal('Active Projects (30 days)', content);
}

function showLanguagesModal() {
  if (!allData) return;
  
  const langStats = allData.language_stats || {};
  const sortedLangs = Object.entries(langStats)
    .sort((a, b) => b[1].bytes - a[1].bytes);
  
  const content = `
    <p>All programming languages used across ${allData.repos_total} repositories</p>
    <div class="modal-grid">
      ${sortedLangs.map(([lang, stats]) => `
        <div class="modal-grid-item">
          <div class="lang-name">${lang}</div>
          <div class="lang-count">${stats.repos} repositories</div>
          <div class="lang-count">${(stats.bytes / 1024).toFixed(1)} KB code</div>
        </div>
      `).join('')}
    </div>
  `;
  
  openModal('All Languages', content);
}

function showOrgMembersModal() {
  if (!allData) return;
  
  const memberCount = allData.org_members || 0;
  
  const content = `
    <p style="font-size: 16px;">Total organization members: <strong style="color: var(--accent);">${formatNumber(memberCount)}</strong></p>
    <p style="margin-top: 16px; color: var(--text-secondary);">This represents the developer density of the Talent Index community.</p>
    <div style="margin-top: 28px; padding: 24px; background: var(--bg-elevated); border: 1px solid var(--border-light); border-radius: 12px; text-align: center;">
      <p style="margin-bottom: 20px; color: var(--text-secondary);">View all members and their contributions on GitHub:</p>
      <a href="https://github.com/orgs/Talent-Index/people" 
         target="_blank" 
         class="btn-primary" 
         style="display: inline-block; padding: 12px 28px; text-decoration: none; border-radius: 8px;">
        View Organization Members →
      </a>
    </div>
  `;
  
  openModal('Organization Members', content);
}
