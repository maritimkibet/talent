// WOW Features: Particles, Activity Feed, Achievements, Cards View
// Adds visual showstoppers to the dashboard

// ===== PARTICLE BACKGROUND =====
class ParticleBackground {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.particleCount = 50;
    this.mouse = { x: null, y: null, radius: 150 };
    
    this.init();
    this.animate();
    this.setupEvents();
  }
  
  init() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    for (let i = 0; i < this.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1
      });
    }
  }
  
  setupEvents() {
    window.addEventListener('resize', () => {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    });
    
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.x;
      this.mouse.y = e.y;
    });
  }
  
  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Update and draw particles
    this.particles.forEach((particle, i) => {
      // Move particle
      particle.x += particle.vx;
      particle.y += particle.vy;
      
      // Bounce off edges
      if (particle.x < 0 || particle.x > this.canvas.width) particle.vx *= -1;
      if (particle.y < 0 || particle.y > this.canvas.height) particle.vy *= -1;
      
      // Mouse interaction
      const dx = this.mouse.x - particle.x;
      const dy = this.mouse.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < this.mouse.radius) {
        const force = (this.mouse.radius - distance) / this.mouse.radius;
        particle.x -= dx * force * 0.02;
        particle.y -= dy * force * 0.02;
      }
      
      // Draw particle
      this.ctx.fillStyle = 'rgba(99, 102, 241, 0.5)';
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
      
      // Connect nearby particles
      for (let j = i + 1; j < this.particles.length; j++) {
        const other = this.particles[j];
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 100) {
          this.ctx.strokeStyle = `rgba(99, 102, 241, ${0.2 * (1 - distance / 100)})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.beginPath();
          this.ctx.moveTo(particle.x, particle.y);
          this.ctx.lineTo(other.x, other.y);
          this.ctx.stroke();
        }
      }
    });
    
    requestAnimationFrame(() => this.animate());
  }
}

// ===== LIVE ACTIVITY FEED =====
class ActivityFeed {
  constructor(containerId, data) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.data = data;
    this.activities = [];
    this.maxActivities = 10;
    
    this.generateActivities();
    this.render();
    this.startAutoScroll();
  }
  
  generateActivities() {
    const repos = this.data.repos || [];
    const contributors = this.data.leaderboards?.top_contributors_30d || [];
    
    // Generate activity items from recent commits
    repos.forEach(repo => {
      if (repo.last_commit_at && repo.contributors && repo.contributors.length > 0) {
        const contributor = repo.contributors[0];
        this.activities.push({
          type: 'commit',
          user: contributor.login,
          repo: repo.name,
          repoFull: repo.full,
          time: repo.last_commit_at,
          commits: repo.commits_count || 0
        });
      }
    });
    
    // Sort by time and take most recent
    this.activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    this.activities = this.activities.slice(0, this.maxActivities);
  }
  
  render() {
    if (this.activities.length === 0) {
      this.container.innerHTML = '<div class="activity-item">No recent activity</div>';
      return;
    }
    
    this.container.innerHTML = this.activities.map(activity => {
      const timeAgo = this.formatTimeAgo(activity.time);
      
      return `
        <div class="activity-item">
          <img src="https://github.com/${activity.user}.png" 
               alt="${activity.user}" 
               class="activity-avatar"
               onerror="this.style.display='none'">
          <div class="activity-details">
            <div class="activity-text">
              <strong>@${activity.user}</strong> pushed ${activity.commits} commit${activity.commits > 1 ? 's' : ''} to 
              <a href="https://github.com/${activity.repoFull}" target="_blank">${activity.repo}</a>
            </div>
            <div class="activity-time">${timeAgo}</div>
          </div>
          <div class="activity-icon">💻</div>
        </div>
      `;
    }).join('');
  }
  
  formatTimeAgo(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
  
  startAutoScroll() {
    // Simulate new activities by rotating existing ones
    setInterval(() => {
      if (this.activities.length > 1) {
        const first = this.activities.shift();
        this.activities.push(first);
        this.render();
      }
    }, 5000); // Rotate every 5 seconds
  }
}

// ===== ACHIEVEMENT BADGES =====
class AchievementSystem {
  constructor(containerId, data) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.data = data;
    this.achievements = this.defineAchievements();
    this.render();
  }
  
  defineAchievements() {
    const repos = this.data.repos || [];
    const totalCommits = this.data.total_commits || 0;
    const totalRepos = this.data.repos_total || 0;
    const contributors = new Set();
    repos.forEach(r => (r.contributors || []).forEach(c => contributors.add(c.login)));
    const totalContributors = contributors.size;
    const totalStars = repos.reduce((sum, r) => sum + (r.stars || 0), 0);
    
    return [
      {
        id: 'first-100-repos',
        icon: '🎯',
        title: 'Century Club',
        description: '100+ repositories',
        progress: Math.min(100, (totalRepos / 100) * 100),
        unlocked: totalRepos >= 100
      },
      {
        id: 'commit-master',
        icon: '💪',
        title: 'Commit Master',
        description: '10,000+ commits',
        progress: Math.min(100, (totalCommits / 10000) * 100),
        unlocked: totalCommits >= 10000
      },
      {
        id: 'community-builder',
        icon: '👥',
        title: 'Community Builder',
        description: '50+ contributors',
        progress: Math.min(100, (totalContributors / 50) * 100),
        unlocked: totalContributors >= 50
      },
      {
        id: 'star-collector',
        icon: '⭐',
        title: 'Star Collector',
        description: '500+ GitHub stars',
        progress: Math.min(100, (totalStars / 500) * 100),
        unlocked: totalStars >= 500
      },
      {
        id: 'polyglot',
        icon: '🌐',
        title: 'Polyglot',
        description: '10+ languages',
        progress: Math.min(100, (Object.keys(this.data.language_stats || {}).length / 10) * 100),
        unlocked: Object.keys(this.data.language_stats || {}).length >= 10
      },
      {
        id: 'nationwide',
        icon: '🇰🇪',
        title: 'Nationwide',
        description: 'Developers in 20+ counties',
        progress: 75, // Placeholder
        unlocked: true
      }
    ];
  }
  
  render() {
    this.container.innerHTML = this.achievements.map(achievement => `
      <div class="achievement-badge ${achievement.unlocked ? '' : 'locked'}" 
           title="${achievement.description}"
           onclick="showAchievementDetails('${achievement.id}', '${achievement.title}', '${achievement.description}', ${achievement.progress}, ${achievement.unlocked})"
           style="cursor: pointer;">
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-title">${achievement.title}</div>
        <div class="achievement-desc">${achievement.description}</div>
        <div class="achievement-progress">
          <div class="achievement-progress-bar" style="width: ${achievement.progress}%"></div>
        </div>
      </div>
    `).join('');
  }
}

// ===== REPOSITORY CARDS VIEW =====
class RepositoryCardsView {
  constructor(containerId, repos) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    
    this.repos = repos;
    this.render();
  }
  
  render() {
    if (!this.repos || this.repos.length === 0) {
      this.container.innerHTML = '<div class="loading">No repositories found</div>';
      return;
    }
    
    this.container.innerHTML = this.repos.map(repo => {
      const contributors = repo.contributors || [];
      const topContributors = contributors.slice(0, 3);
      
      return `
        <div class="repo-card">
          <div class="repo-card-header">
            <h3 class="repo-card-title">
              <a href="https://github.com/${repo.full}" target="_blank">${repo.name}</a>
            </h3>
            <span class="repo-card-track">${repo.track || 'other'}</span>
          </div>
          
          <div class="repo-card-meta">
            <div class="repo-card-meta-item">
              <span>💻</span>
              <span>${repo.language || 'N/A'}</span>
            </div>
            <div class="repo-card-meta-item">
              <span>📅</span>
              <span>${this.formatDate(repo.last_commit_at)}</span>
            </div>
          </div>
          
          <div class="repo-card-stats">
            <div class="repo-card-stat">
              <span class="repo-card-stat-value">${this.formatNumber(repo.commits_count || 0)}</span>
              <span class="repo-card-stat-label">Commits</span>
            </div>
            <div class="repo-card-stat">
              <span class="repo-card-stat-value">${repo.stars || 0}</span>
              <span class="repo-card-stat-label">Stars</span>
            </div>
            <div class="repo-card-stat">
              <span class="repo-card-stat-value">${contributors.length}</span>
              <span class="repo-card-stat-label">Contributors</span>
            </div>
          </div>
          
          ${topContributors.length > 0 ? `
            <div class="repo-card-contributors">
              <div class="repo-card-avatars">
                ${topContributors.map(c => `
                  <img src="https://github.com/${c.login}.png" 
                       alt="${c.login}" 
                       class="repo-card-avatar"
                       title="${c.login}"
                       onerror="this.style.display='none'">
                `).join('')}
              </div>
              ${contributors.length > 3 ? `<span style="font-size: 12px; color: var(--text-secondary);">+${contributors.length - 3} more</span>` : ''}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }
  
  formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  }
  
  formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return `${Math.floor(days / 30)}mo ago`;
  }
}

// ===== VIEW TOGGLE =====
function setupViewToggle() {
  const toggleBtn = document.getElementById('toggle-view');
  const viewIcon = document.getElementById('view-icon');
  const tableView = document.getElementById('table-view');
  const cardsView = document.getElementById('cards-view');
  
  if (!toggleBtn || !tableView || !cardsView) return;
  
  let isCardView = false;
  
  toggleBtn.addEventListener('click', () => {
    isCardView = !isCardView;
    
    if (isCardView) {
      tableView.style.display = 'none';
      cardsView.style.display = 'grid';
      viewIcon.textContent = '📊';
      
      // Render cards view with current filtered data
      if (window.filteredData) {
        new RepositoryCardsView('cards-view', window.filteredData);
      }
    } else {
      tableView.style.display = 'block';
      cardsView.style.display = 'none';
      viewIcon.textContent = '📋';
    }
  });
}

// ===== STARS & FORKS CALCULATION =====
function updateStarsAndForks(data) {
  const repos = data.repos || [];
  const totalStars = repos.reduce((sum, r) => sum + (r.stars || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks || 0), 0);
  
  const starsEl = document.getElementById('total-stars');
  const forksEl = document.getElementById('total-forks');
  
  if (starsEl) {
    starsEl.setAttribute('data-count', totalStars);
    starsEl.textContent = formatNumber(totalStars);
  }
  
  if (forksEl) {
    forksEl.setAttribute('data-count', totalForks);
    forksEl.textContent = formatNumber(totalForks);
  }
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString();
}

// ===== ACHIEVEMENT DETAILS MODAL =====
function showAchievementDetails(id, title, description, progress, unlocked) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    backdrop-filter: blur(10px);
  `;
  
  const statusEmoji = unlocked ? '✅' : '🔒';
  const statusText = unlocked ? 'Unlocked!' : `${Math.round(progress)}% Complete`;
  
  modal.innerHTML = `
    <div style="
      background: var(--card-bg);
      border-radius: 20px;
      padding: 40px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
      border: 1px solid var(--border-color);
      text-align: center;
    ">
      <div style="font-size: 80px; margin-bottom: 20px;">${statusEmoji}</div>
      <h2 style="font-size: 32px; margin-bottom: 10px; color: var(--text-primary);">${title}</h2>
      <p style="font-size: 18px; color: var(--text-secondary); margin-bottom: 30px;">${description}</p>
      
      <div style="margin-bottom: 30px;">
        <div style="
          background: var(--bg-secondary);
          height: 20px;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 10px;
        ">
          <div style="
            background: linear-gradient(90deg, #6366f1, #8b5cf6);
            height: 100%;
            width: ${progress}%;
            transition: width 0.3s ease;
          "></div>
        </div>
        <div style="font-size: 16px; color: var(--text-secondary);">${statusText}</div>
      </div>
      
      <button onclick="this.closest('.modal-overlay').remove()" style="
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        color: white;
        border: none;
        padding: 12px 30px;
        border-radius: 10px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s;
      " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
        Close
      </button>
    </div>
  `;
  
  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };
  
  document.body.appendChild(modal);
}

// ===== INITIALIZE WOW FEATURES =====
function initializeWowFeatures(data) {
  // Particle background
  new ParticleBackground('particles-canvas');
  
  // Activity feed
  new ActivityFeed('activity-feed-content', data);
  
  // Achievement badges
  new AchievementSystem('achievements-grid', data);
  
  // View toggle
  setupViewToggle();
  
  // Stars & forks
  updateStarsAndForks(data);
  
  console.log('WOW features initialized! 🎉');
}

// Export for use in main script
if (typeof window !== 'undefined') {
  window.initializeWowFeatures = initializeWowFeatures;
  window.RepositoryCardsView = RepositoryCardsView;
  window.showAchievementDetails = showAchievementDetails;
}
