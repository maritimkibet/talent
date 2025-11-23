# 🌍 Talent Index - Kenya Tech Dashboard

> A comprehensive dashboard tracking technical talent across Kenya's 47 counties

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://talent-index-dashboard.web.app)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Firebase](https://img.shields.io/badge/hosting-Firebase-orange)](https://firebase.google.com)

![Dashboard Preview](image.png)

---

## 🎉 NEW: Enhanced Data Collection (v2.1.0)

**All requested features have been implemented!**

### ✅ What's New
1. **Detailed Language Breakdown** - Now shows Solidity, Rust, and ALL languages with bytes of code
2. **Track Mapping from GitHub** - Auto-detects tracks (blockchain, fintech, gaming, AI) from topics
3. **Complete Contributor Lists** - All contributors tracked with accurate commit counts
4. **Developer Density** - Organization member count now displayed
5. **Accurate Repo Count** - Fixed: Now shows 168+ repos (was 152)

### 🚀 Quick Start with Enhanced Sync
```bash
cd backend
python enhanced_sync.py  # New comprehensive sync script
```

**See [`IMPLEMENTATION_COMPLETE.md`](IMPLEMENTATION_COMPLETE.md) for full details.**

---

## ✨ Features

### 📊 **Data Visualization**
- Interactive language distribution chart (doughnut) - **Now shows Solidity, Rust, etc.** ✨
- Activity timeline chart (bar chart)
- Real-time statistics cards - **Now includes org member count** ✨
- County-based heatmap (47 counties)

### 🔍 **Advanced Filtering**
- Real-time search across repos, contributors, and languages
- Filter by programming language
- Time range filter (7/30/90/365 days)
- Sort by commits, recent activity, name, or contributors
- Results count display

### 📥 **Export Capabilities**
- Export data to CSV format
- Export reports to PDF/TXT
- Timestamped filenames
- One-click download

### 📱 **Responsive Design**
- Mobile-first approach
- Touch-friendly controls
- Optimized for all screen sizes
- Adaptive layouts

### 🎨 **User Experience**
- Dark/Light theme toggle
- Smooth loading states
- Skeleton loaders
- Progress indicators
- Error handling

### 🗺️ **County Mapping**
- All 47 Kenya counties
- Developer density heatmap
- County-level statistics
- Population data
- Top languages per county

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js (for Firebase CLI)
- Firebase account
- GitHub personal access token

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/team1-dashboard.git
   cd team1-dashboard
   ```

2. **Install dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Set up environment variables**
   ```bash
   cp backend/.env.example backend/.env
   # Edit .env and add your tokens
   ```

4. **Run locally**
   ```bash
   python3 serve.py
   ```
   Open http://localhost:8000

---

## 📊 Data Collection

### Enhanced Sync (Recommended) ✨

```bash
cd backend
python enhanced_sync.py
```

This will:
- Fetch **ALL** repositories (168+, not just 152)
- Collect **complete language breakdown** (Solidity, Rust, etc.)
- Auto-detect **tracks** from GitHub topics
- Fetch **all contributors** with accurate counts
- Get **organization member count**
- Generate enhanced `site/stats.json`

### Legacy Sync (Still Works)

```bash
cd backend
python3 sync_data.py
```

**Note:** Use `enhanced_sync.py` for the new features!

### Automated Updates

The dashboard uses GitHub Actions to automatically update data daily at 2:00 AM UTC.

---

## 🌐 Deployment

### Deploy to Firebase

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase** (first time only)
   ```bash
   firebase init hosting
   ```

4. **Deploy**
   ```bash
   firebase deploy
   ```

Your dashboard will be live at: `https://your-project.firebaseapp.com`

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid & Flexbox
- **JavaScript (ES6+)** - Vanilla JS for interactivity
- **Chart.js** - Data visualization

### Backend
- **Python 3.10+** - Data collection scripts
- **Flask** - API server (optional)
- **PyGithub** - GitHub API integration

### Hosting & Deployment
- **Firebase Hosting** - Frontend hosting
- **GitHub Actions** - CI/CD automation

### Data Sources
- **GitHub API** - Repository and contributor data
- **Kenya Counties Data** - Geographic and demographic information

---

## 📁 Project Structure

```
team1-dashboard/
├── site/                      # Frontend files
│   ├── index.html            # Main dashboard
│   ├── stats.json            # Data file
│   └── assets/
│       ├── scripts.js        # Dashboard logic
│       ├── styles.css        # Styling
│       └── kenya-map.js      # County mapping
├── backend/                   # Backend scripts
│   ├── sync_data.py          # Data collection
│   ├── app.py                # API server
│   ├── automated_sync.py     # Automated sync
│   └── collectors/
│       └── github_collector.py
├── .github/
│   └── workflows/
│       └── daily-sync.yml    # GitHub Actions
├── firebase.json             # Firebase config
└── README.md                 # This file
```

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `backend/` directory:

```bash
# GitHub API
GITHUB_TOKEN=your_github_personal_access_token

# Optional
SECRET_KEY=your_secret_key_for_api
```

### GitHub Token Permissions

Your GitHub token needs:
- `repo` - Access to repositories
- `read:org` - Read organization data

---

## 📈 Features Breakdown

### Dashboard Components

1. **Stats Cards** (6 cards)
   - Total Repositories
   - Active Contributors
   - Total Commits
   - Active Projects
   - Top Language
   - Average Commits per Repo

2. **Charts** (2 charts)
   - Language Distribution (Doughnut)
   - Activity Timeline (Bar)

3. **Repository Explorer**
   - Searchable table
   - Sortable columns
   - Filterable data
   - Contributor links

4. **County Map**
   - 47 Kenya counties
   - Developer statistics
   - Interactive cards
   - Heatmap visualization

5. **Top Contributors**
   - GitHub avatars
   - Commit counts
   - Profile links

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Talent-Index Organization** - For the vision and support
- **Kenya Tech Community** - For inspiration
- **Contributors** - For making this possible

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-username/team1-dashboard/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/team1-dashboard/discussions)

---

## 📚 Documentation

### Quick Links
- **[IMPLEMENTATION_COMPLETE.md](IMPLEMENTATION_COMPLETE.md)** - ✅ All features implemented
- **[QUICK_START.md](QUICK_START.md)** - Getting started guide
- **[ENHANCEMENTS.md](ENHANCEMENTS.md)** - Technical documentation
- **[BEFORE_AFTER.md](BEFORE_AFTER.md)** - What changed
- **[backend/USAGE_EXAMPLE.md](backend/USAGE_EXAMPLE.md)** - Code examples

### What's New in v2.1.0
1. ✅ **Language Detection** - Solidity, Rust, and all languages tracked
2. ✅ **Track Mapping** - Auto-detected from GitHub topics
3. ✅ **Complete Contributors** - All contributors with accurate counts
4. ✅ **Org Members** - Developer density metric added
5. ✅ **Accurate Counts** - 168+ repos (was 152)

---

## 🎯 Roadmap

### Current Version (v2.1.0) ✨
- ✅ All core features implemented
- ✅ Enhanced data collection
- ✅ Language breakdown (Solidity, Rust, etc.)
- ✅ Track mapping from GitHub
- ✅ Complete contributor tracking
- ✅ Organization member count
- ✅ Mobile responsive
- ✅ County mapping
- ✅ Automated sync

### Future Enhancements
- [ ] Twitter integration
- [ ] AI-powered classification
- [ ] Grant spotting automation
- [ ] Predictive analytics
- [ ] Real-time updates
- [ ] Time-series tracking

---

**Built with ❤️ for the Kenyan tech community**

🇰🇪 **Empowering Kenya's Tech Talent** 🚀

---

## 📊 Stats

![GitHub stars](https://img.shields.io/github/stars/your-username/team1-dashboard?style=social)
![GitHub forks](https://img.shields.io/github/forks/your-username/team1-dashboard?style=social)
![GitHub watchers](https://img.shields.io/github/watchers/your-username/team1-dashboard?style=social)

---

*Last Updated: November 2025*
