// Kenya Counties Data and Mapping
// 47 counties with coordinates and boundaries

const KENYA_COUNTIES = [
  { name: "Nairobi", code: "NRB", lat: -1.2921, lng: 36.8219, population: 4397073 },
  { name: "Mombasa", code: "MBA", lat: -4.0435, lng: 39.6682, population: 1208333 },
  { name: "Kisumu", code: "KSM", lat: -0.0917, lng: 34.7680, population: 1155574 },
  { name: "Nakuru", code: "NKR", lat: -0.3031, lng: 36.0800, population: 2162202 },
  { name: "Uasin Gishu", code: "UGS", lat: 0.5199, lng: 35.2698, population: 1163186 },
  { name: "Kiambu", code: "KBU", lat: -1.1714, lng: 36.8356, population: 2417735 },
  { name: "Machakos", code: "MKS", lat: -1.5177, lng: 37.2634, population: 1421932 },
  { name: "Meru", code: "MRU", lat: 0.0469, lng: 37.6556, population: 1545714 },
  { name: "Nyeri", code: "NYR", lat: -0.4197, lng: 36.9475, population: 759164 },
  { name: "Kakamega", code: "KKG", lat: 0.2827, lng: 34.7519, population: 1867579 },
  { name: "Bungoma", code: "BGM", lat: 0.5635, lng: 34.5606, population: 1670570 },
  { name: "Trans Nzoia", code: "TNZ", lat: 1.0518, lng: 34.9503, population: 990341 },
  { name: "Kericho", code: "KRC", lat: -0.3676, lng: 35.2839, population: 901777 },
  { name: "Bomet", code: "BMT", lat: -0.7895, lng: 35.3086, population: 875689 },
  { name: "Nandi", code: "NND", lat: 0.1836, lng: 35.1270, population: 885711 },
  { name: "Baringo", code: "BRG", lat: 0.4684, lng: 36.0891, population: 666763 },
  { name: "Laikipia", code: "LKP", lat: 0.3629, lng: 36.7820, population: 518560 },
  { name: "Samburu", code: "SMB", lat: 1.2153, lng: 36.9453, population: 310327 },
  { name: "Turkana", code: "TRK", lat: 3.1167, lng: 35.5989, population: 926976 },
  { name: "West Pokot", code: "WPK", lat: 1.6208, lng: 35.1115, population: 621241 },
  { name: "Elgeyo Marakwet", code: "EMW", lat: 0.8333, lng: 35.4667, population: 454480 },
  { name: "Nyandarua", code: "NYD", lat: -0.1833, lng: 36.5167, population: 638289 },
  { name: "Kirinyaga", code: "KRG", lat: -0.6589, lng: 37.3831, population: 610411 },
  { name: "Murang'a", code: "MRG", lat: -0.7833, lng: 37.1500, population: 1056640 },
  { name: "Embu", code: "EMB", lat: -0.5392, lng: 37.4575, population: 608599 },
  { name: "Tharaka Nithi", code: "THN", lat: -0.2667, lng: 37.9667, population: 393177 },
  { name: "Kitui", code: "KTI", lat: -1.3667, lng: 38.0167, population: 1136187 },
  { name: "Makueni", code: "MKN", lat: -2.2667, lng: 37.8333, population: 987653 },
  { name: "Taita Taveta", code: "TTT", lat: -3.3167, lng: 38.4833, population: 340671 },
  { name: "Kilifi", code: "KLF", lat: -3.6309, lng: 39.8494, population: 1453787 },
  { name: "Kwale", code: "KWL", lat: -4.1833, lng: 39.4500, population: 866820 },
  { name: "Lamu", code: "LMU", lat: -2.2717, lng: 40.9020, population: 143920 },
  { name: "Tana River", code: "TNR", lat: -1.5167, lng: 39.9833, population: 315943 },
  { name: "Garissa", code: "GRS", lat: -0.4536, lng: 39.6401, population: 841353 },
  { name: "Wajir", code: "WJR", lat: 1.7500, lng: 40.0667, population: 781263 },
  { name: "Mandera", code: "MND", lat: 3.9366, lng: 41.8550, population: 1025756 },
  { name: "Marsabit", code: "MSB", lat: 2.3333, lng: 37.9833, population: 459785 },
  { name: "Isiolo", code: "ISL", lat: 0.3556, lng: 37.5833, population: 268002 },
  { name: "Kajiado", code: "KJD", lat: -2.0978, lng: 36.7820, population: 1117840 },
  { name: "Narok", code: "NRK", lat: -1.0833, lng: 35.8667, population: 1157873 },
  { name: "Vihiga", code: "VHG", lat: 0.0667, lng: 34.7167, population: 590013 },
  { name: "Busia", code: "BSA", lat: 0.4333, lng: 34.1167, population: 893681 },
  { name: "Siaya", code: "SYA", lat: 0.0667, lng: 34.2833, population: 993183 },
  { name: "Homa Bay", code: "HMB", lat: -0.5167, lng: 34.4500, population: 1131950 },
  { name: "Migori", code: "MGR", lat: -1.0634, lng: 34.4731, population: 1116436 },
  { name: "Nyamira", code: "NYM", lat: -0.5667, lng: 34.9333, population: 605576 },
  { name: "Kisii", code: "KSI", lat: -0.6817, lng: 34.7680, population: 1266860 }
];

// Geocode location string to county
function geocodeToCounty(location) {
  if (!location) return null;
  
  const locationLower = location.toLowerCase();
  
  for (const county of KENYA_COUNTIES) {
    if (locationLower.includes(county.name.toLowerCase())) {
      return county.name;
    }
  }
  
  // Check if "kenya" is mentioned
  if (locationLower.includes('kenya') || locationLower.includes('ke')) {
    return 'Kenya (Unspecified)';
  }
  
  return null;
}

// Calculate county statistics from repository data
function calculateCountyStats(repos) {
  const countyStats = {};
  
  // Initialize all counties
  KENYA_COUNTIES.forEach(county => {
    countyStats[county.name] = {
      ...county,
      developers: new Set(),
      repos: 0,
      commits: 0,
      languages: {}
    };
  });
  
  // Process repositories
  repos.forEach(repo => {
    repo.contributors?.forEach(contributor => {
      // Try to determine county from contributor data
      // In production, this would come from user profiles
      const county = geocodeToCounty(contributor.location || '');
      
      if (county && countyStats[county]) {
        countyStats[county].developers.add(contributor.login);
        countyStats[county].commits += contributor.commits;
        
        if (repo.language) {
          countyStats[county].languages[repo.language] = 
            (countyStats[county].languages[repo.language] || 0) + 1;
        }
      }
    });
  });
  
  // Convert Set to count
  Object.keys(countyStats).forEach(county => {
    countyStats[county].developerCount = countyStats[county].developers.size;
    delete countyStats[county].developers;
  });
  
  return countyStats;
}

// Create interactive Kenya map
function createKenyaMap(containerId, countyStats) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  // Create SVG-based visualization
  const width = container.clientWidth;
  const height = 600;
  
  // Find max values for scaling
  const maxDevelopers = Math.max(...Object.values(countyStats).map(c => c.developerCount));
  const maxCommits = Math.max(...Object.values(countyStats).map(c => c.commits));
  
  // Create map visualization
  let html = '<div class="kenya-map-container">';
  html += '<div class="map-legend">';
  html += '<h4>Developer Density</h4>';
  html += '<div class="legend-scale">';
  html += '<span class="legend-low">Low</span>';
  html += '<div class="legend-gradient"></div>';
  html += '<span class="legend-high">High</span>';
  html += '</div>';
  html += '</div>';
  
  html += '<div class="county-grid">';
  
  // Sort counties by developer count
  const sortedCounties = Object.values(countyStats)
    .sort((a, b) => b.developerCount - a.developerCount);
  
  sortedCounties.forEach(county => {
    const intensity = maxDevelopers > 0 ? county.developerCount / maxDevelopers : 0;
    const color = getHeatmapColor(intensity);
    
    html += `
      <div class="county-card" style="border-left: 4px solid ${color}" data-county="${county.name}">
        <div class="county-header">
          <h4>${county.name}</h4>
          <span class="county-code">${county.code}</span>
        </div>
        <div class="county-stats">
          <div class="county-stat">
            <span class="stat-value">${county.developerCount}</span>
            <span class="stat-label">Developers</span>
          </div>
          <div class="county-stat">
            <span class="stat-value">${formatNumber(county.commits)}</span>
            <span class="stat-label">Commits</span>
          </div>
          <div class="county-stat">
            <span class="stat-value">${formatNumber(county.population)}</span>
            <span class="stat-label">Population</span>
          </div>
        </div>
        ${county.developerCount > 0 ? `
          <div class="county-languages">
            ${Object.entries(county.languages)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([lang, count]) => `<span class="lang-tag">${lang}</span>`)
              .join('')}
          </div>
        ` : ''}
      </div>
    `;
  });
  
  html += '</div></div>';
  
  container.innerHTML = html;
}

// Get heatmap color based on intensity (0-1)
function getHeatmapColor(intensity) {
  if (intensity === 0) return '#30363d';
  if (intensity < 0.2) return '#0e4429';
  if (intensity < 0.4) return '#006d32';
  if (intensity < 0.6) return '#26a641';
  if (intensity < 0.8) return '#39d353';
  return '#58a6ff';
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString();
}

// Export for use in main script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { KENYA_COUNTIES, geocodeToCounty, calculateCountyStats, createKenyaMap };
}
