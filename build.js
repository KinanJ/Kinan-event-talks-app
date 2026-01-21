const fs = require('fs');
const path = require('path');

const distPath = path.join(__dirname, 'dist');
const srcPath = path.join(__dirname, 'src');
const dataPath = path.join(__dirname, 'data');

if (!fs.existsSync(distPath)) {
    fs.mkdirSync(distPath);
}

const talks = fs.readFileSync(path.join(dataPath, 'talks.json'), 'utf-8');
let html = fs.readFileSync(path.join(srcPath, 'index.html'), 'utf-8');
const css = fs.readFileSync(path.join(srcPath, 'styles.css'), 'utf-8');
let script = fs.readFileSync(path.join(srcPath, 'script.js'), 'utf-8');

// Inject CSS
html = html.replace('<link rel="stylesheet" href="styles.css">', `<style>${css}</style>`);

// Inject script and data
const dataAndScript = `
<script>
    document.addEventListener('DOMContentLoaded', () => {
    const talks = ${talks}; 

    const scheduleContainer = document.getElementById('schedule');
    const talkTemplate = document.getElementById('talk-template');
    const searchInput = document.getElementById('searchInput');

    const generateSchedule = (talksData) => {
        scheduleContainer.innerHTML = '';
        let currentTime = new Date('2026-01-21T10:00:00');

        talksData.forEach((talk, index) => {
            const talkElement = talkTemplate.content.cloneNode(true);

            const startTime = new Date(currentTime);
            const endTime = new Date(currentTime.getTime() + talk.duration * 60000);

            talkElement.querySelector('.start-time').textContent = startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            talkElement.querySelector('.end-time').textContent = endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            talkElement.querySelector('.talk-title').textContent = talk.title;
            talkElement.querySelector('.talk-speakers').textContent = 'By: ' + talk.speakers.join(', ');
            talkElement.querySelector('.talk-categories').innerHTML = talk.categories.map(cat => '<span>' + cat + '</span>').join('');
            talkElement.querySelector('.talk-description').textContent = talk.description;

            scheduleContainer.appendChild(talkElement);

            currentTime = new Date(endTime.getTime() + 10 * 60000); // 10 minute break

            if (index === 2) { // Lunch break after the 3rd talk
                const lunchBreakElement = document.createElement('div');
                lunchBreakElement.className = 'talk';
                const lunchStartTime = new Date(currentTime);
                const lunchEndTime = new Date(currentTime.getTime() + 60 * 60000);
                lunchBreakElement.innerHTML =
                    '<div class="talk-time">' +
                        '<span class="start-time">' + lunchStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</span> - ' +
                        '<span class="end-time">' + lunchEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</span>' +
                    '</div>' +
                    '<div class="talk-details">' +
                        '<h2 class="talk-title">Lunch Break</h2>' +
                    '</div>';
                scheduleContainer.appendChild(lunchBreakElement);
                currentTime = new Date(lunchEndTime.getTime() + 10 * 60000);
            }
        });
    }

    const filterTalks = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredTalks = talks.filter(talk => 
            talk.categories.some(cat => cat.toLowerCase().includes(searchTerm))
        );
        generateSchedule(filteredTalks);
    }

    searchInput.addEventListener('input', filterTalks);
    generateSchedule(talks);
});
</script>
`;

html = html.replace('<script src="script.js"></script>', dataAndScript);


fs.writeFileSync(path.join(distPath, 'index.html'), html);

console.log('Successfully built the website to dist/index.html');
