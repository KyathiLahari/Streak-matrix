// Load categories from local storage or defaults
let categories = JSON.parse(localStorage.getItem('streakCategories')) || [
    { id: 1, name: 'Coding', emoji: '💻', currentStreak: 0, lastCompleted: null },
    { id: 2, name: 'Workout', emoji: '💪', currentStreak: 0, lastCompleted: null }
];

const achievementMilestones = [
    { id: 'bronze', days: 3, title: 'Spark Ignition', emoji: '🥉', desc: 'Reach a 3-day streak' },
    { id: 'silver', days: 7, title: 'Week Warrior', emoji: '🥈', desc: 'Reach a 7-day streak' },
    { id: 'gold', days: 14, title: 'Matrix Master', emoji: '🥇', desc: 'Reach a 14-day streak' },
    { id: 'cyber', days: 30, title: 'Unstoppable AI', emoji: '🌌', desc: 'Reach a 30-day streak' }
];

const gridContainer = document.getElementById('grid-container');
const categoryForm = document.getElementById('category-form');
const badgesGrid = document.getElementById('badges-grid');
const toast = document.getElementById('achievement-toast');

function getTodayString() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getYesterdayString() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function checkStreakExpirations() {
    const today = getTodayString();
    const yesterday = getYesterdayString();

    categories.forEach(cat => {
        if (cat.lastCompleted && cat.lastCompleted !== today && cat.lastCompleted !== yesterday) {
            cat.currentStreak = 0;
        }
    });
    saveToLocalStorage();
}

function saveToLocalStorage() {
    localStorage.setItem('streakCategories', JSON.stringify(categories));
}

function triggerMilestoneCelebration(title, emoji) {
    toast.innerHTML = `<span>${emoji}</span> Achievement Unlocked: <strong>${title}</strong>!`;
    toast.className = "toast-visible";
    
    setTimeout(() => {
        toast.className = "toast-hidden";
    }, 4000);
}

// Render out the UI Grid elements dynamically
function renderGrid() {
    gridContainer.innerHTML = '';
    const today = getTodayString();

    categories.forEach(cat => {
        const isCompletedToday = cat.lastCompleted === today;
        const isHighStreak = cat.currentStreak >= 5;

        const card = document.createElement('div');
        card.className = `streak-card ${isCompletedToday ? 'completed' : ''} ${isHighStreak ? 'high-streak' : ''}`;
        
        card.innerHTML = `
            <button class="delete-btn" onclick="deleteCategory(event, ${cat.id})">×</button>
            
            <div class="card-top">
                <span class="card-emoji">${cat.emoji}</span>
                <div class="streak-counter">
                    <div class="streak-number">${cat.currentStreak}</div>
                    <div class="streak-label">Days</div>
                </div>
            </div>
            <div class="card-title">${cat.name}</div>
            <div class="checkbox-container">
                <div class="circular-checkbox" onclick="toggleStreak(${cat.id})"></div>
            </div>
        `;
        gridContainer.appendChild(card);
    });

    renderAchievements();
}

// NEW: Delete Engine Logic
window.deleteCategory = function(event, id) {
    // Stops the click from accidentally triggering the toggleStreak event underneath
    event.stopPropagation();

    const cat = categories.find(c => c.id === id);
    if (!cat) return;

    // Optional confirmation box to safe-guard streaks
    const confirmDelete = confirm(`Are you sure you want to delete "${cat.name}"? This will permanently wipe out your streak.`);
    
    if (confirmDelete) {
        // Filter out the selected card
        categories = categories.filter(c => c.id !== id);
        saveToLocalStorage();
        renderGrid();
    }
};

function renderAchievements() {
    badgesGrid.innerHTML = '';
    const maxStreak = categories.reduce((max, cat) => cat.currentStreak > max ? cat.currentStreak : max, 0);

    achievementMilestones.forEach(badge => {
        const isUnlocked = maxStreak >= badge.days;
        
        const badgeCard = document.createElement('div');
        badgeCard.className = `badge-card ${isUnlocked ? 'unlocked ' + badge.id : 'locked'}`;
        badgeCard.innerHTML = `
            <div class="badge-emoji">${badge.emoji}</div>
            <div class="badge-info">
                <div class="badge-title">${badge.title}</div>
                <div class="badge-desc">${badge.desc}</div>
            </div>
        `;
        badgesGrid.appendChild(badgeCard);
    });
}

window.toggleStreak = function(id) {
    const today = getTodayString();
    const yesterday = getYesterdayString();
    const cat = categories.find(c => c.id === id);

    if (!cat) return;

    if (cat.lastCompleted === today) {
        cat.lastCompleted = cat.currentStreak > 1 ? yesterday : null;
        cat.currentStreak = Math.max(0, cat.currentStreak - 1);
    } else {
        cat.currentStreak += 1;
        cat.lastCompleted = today;

        const matchingMilestone = achievementMilestones.find(m => m.days === cat.currentStreak);
        if (matchingMilestone) {
            triggerMilestoneCelebration(matchingMilestone.title, matchingMilestone.emoji);
        }
    }

    saveToLocalStorage();
    renderGrid();
};

categoryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('category-name');
    const emojiInput = document.getElementById('category-emoji');

    const newCategory = {
        id: Date.now(),
        name: nameInput.value.trim(),
        emoji: emojiInput.value.trim() || '🔥',
        currentStreak: 0,
        lastCompleted: null
    };

    categories.push(newCategory);
    saveToLocalStorage();
    renderGrid();

    nameInput.value = '';
    emojiInput.value = '';
});

checkStreakExpirations();
renderGrid();