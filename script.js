// Database Initialization
let db = JSON.parse(localStorage.getItem('school_db'));
let currentUser = null;

const save = () => localStorage.setItem('school_db', JSON.stringify(db));

// 1. Prohibited Site Detection Simulation
// Checks if the user tries to use the internal "Research" tool for bad sites
function checkWebSafety(url) {
    const blacklist = ["games.com", "roblox.com", "discord.com", "social.com"];
    const isIllegal = blacklist.some(site => url.toLowerCase().includes(site));
    
    if (isIllegal) {
        issuePointManual(currentUser.id, -5, "Prohibited Website Detected: " + url);
        alert("SECURITY VIOLATION: Level 2 Penalty issued for prohibited web access.");
        return false;
    }
    return true;
}

// 2. Authentication
function handleLogin() {
    const id = document.getElementById('user-id').value;
    const pass = document.getElementById('user-pass').value;
    const user = db.users.find(u => u.id === id && u.passcode === pass);

    if (user) {
        currentUser = user;
        document.getElementById('login-overlay').style.display = 'none';
        document.getElementById('app-container').style.display = 'flex';
        document.getElementById('user-info').innerText = `${user.name} (${user.role.toUpperCase()})`;
        
        if (user.role === 'teacher') {
            document.getElementById('teacher-nav').style.display = 'block';
            populateStudentList();
        }
        render();
    } else {
        alert("Invalid ID or Passcode.");
    }
}

// 3. Main Rendering Engine
function render() {
    const isTeacher = currentUser.role === 'teacher';
    
    // Filter Behaviour for the specific student (unless teacher)
    const records = isTeacher ? db.behaviour : db.behaviour.filter(b => b.sid === currentUser.id);
    let total = records.reduce((sum, item) => sum + item.points, 0);
    
    document.getElementById('behaviour-log').innerHTML = records.map(r => `
        <tr>
            <td>${r.date}</td>
            <td>${r.level}</td>
            <td>${r.reason}</td>
            <td class="${r.points < 0 ? 'neg' : 'pos'}">${r.points}</td>
        </tr>
    `).join('');
    
    document.getElementById('balance').innerText = total;

    // Render Homework
    document.getElementById('homework').innerHTML = db.homework.map(h => `
        <div class="card">
            <h3>${h.title}</h3>
            <p>${h.instructions}</p>
            <small>Due: ${h.dueDate} | Set by: ${h.teacher}</small>
            <div style="margin-top:10px">
                <button onclick="submitHW('${h.title}')">Submit Work</button>
            </div>
        </div>
    `).join('');

    // Render Detentions
    const myDetentions = isTeacher ? db.detentions : db.detentions.filter(d => d.sid === currentUser.id);
    document.getElementById('detention-list').innerHTML = myDetentions.map(d => `
        <div class="card" style="border-left: 5px solid #e74c3c">
            <h4>DETENTION: ${d.reason}</h4>
            <p>Assigned to Student ID: ${d.sid}</p>
        </div>
    `).join('');
}

// 4. Teacher Functions: Add Person
function addPerson() {
    const name = document.getElementById('new-name').value;
    const id = document.getElementById('new-id').value;
    const pass = document.getElementById('new-pass').value;

    if(name && id && pass) {
        db.users.push({ id, name, passcode: pass, role: "student" });
        save();
        populateStudentList();
        alert("Student added successfully.");
    }
}

// 5. Teacher Functions: Assign Attribute to Person
function issuePoint() {
    const sid = document.getElementById('target-student').value;
    const pts = parseInt(document.getElementById('pt-val').value);
    const reason = document.getElementById('pt-reason').value || "Teacher Action";

    issuePointManual(sid, pts, reason);
    alert("Points issued to " + sid);
}

// 6. Manual Point & Penalty Logic
function issuePointManual(sid, pts, reason) {
    db.behaviour.push({
        sid: sid,
        date: new Date().toLocaleDateString(),
        level: pts <= -5 ? "Level 2" : "Level 1",
        reason: reason,
        points: pts
    });

    if (pts <= -5) {
        db.detentions.push({ sid: sid, reason: "Level 2 Violation: " + reason });
    }
    save();
    render();
}

// 7. Utility Functions
function populateStudentList() {
    const select = document.getElementById('target-student');
    if(select) {
        select.innerHTML = db.users.filter(u => u.role === 'student')
            .map(s => `<option value="${s.id}">${s.name} (${s.id})</option>`).join('');
    }
}

function showTab(id) {
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    document.getElementById('tab-title').innerText = id.toUpperCase();
}

function postHW() {
    const title = document.getElementById('hw-title').value;
    const desc = document.getElementById('hw-desc').value;
    const due = document.getElementById('hw-due').value;

    db.homework.push({ title, instructions: desc, dueDate: due, teacher: currentUser.name });
    save(); render(); showTab('homework');
}

function submitHW(title) {
    alert("Work for '" + title + "' has been uploaded to the teacher's folder.");
}