// ===== CONFIGURATION =====
const ACCESS_CODE = 'arnold';
const EMAIL_RECIPIENT = 'ssegawaarnold85@gmail.com';

// ===== STATE =====
let attendance = [];
let timerInterval;
let seconds = 0;

// ===== DOM REFS =====
const loginScreen = document.getElementById('loginScreen');
const mainScreen = document.getElementById('mainScreen');
const accessCodeInput = document.getElementById('accessCode');
const loginError = document.getElementById('loginError');
const participantNameInput = document.getElementById('participantName');
const attendanceBody = document.getElementById('attendanceBody');
const totalCount = document.getElementById('totalCount');
const presentCount = document.getElementById('presentCount');
const timerDisplay = document.getElementById('timer');
const logMessage = document.getElementById('logMessage');

// ===== LOAD SAVED DATA =====
function loadAttendance() {
    const saved = localStorage.getItem('meetingAttendance');
    if (saved) {
        attendance = JSON.parse(saved);
        renderTable();
    }
}

function saveAttendance() {
    localStorage.setItem('meetingAttendance', JSON.stringify(attendance));
    renderTable();
}

// ===== RENDER TABLE =====
function renderTable() {
    if (attendance.length === 0) {
        attendanceBody.innerHTML = '<tr><td colspan="4" class="empty">No attendees yet</td></tr>';
        totalCount.textContent = '0';
        presentCount.textContent = '0';
        return;
    }

    let html = '';
    attendance.forEach((person, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td><strong>${escapeHtml(person.name)}</strong></td>
                <td>${person.time}</td>
                <td><span class="status-badge">✅ Present</span></td>
            </tr>
        `;
    });
    attendanceBody.innerHTML = html;
    totalCount.textContent = attendance.length;
    presentCount.textContent = attendance.length;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ===== LOG ATTENDANCE =====
function logAttendance() {
    const name = participantNameInput.value.trim();
    if (!name) {
        logMessage.textContent = '⚠️ Please enter your name.';
        logMessage.style.color = '#e74c3c';
        return;
    }

    if (attendance.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        logMessage.textContent = '⚠️ This name is already logged in.';
        logMessage.style.color = '#e74c3c';
        return;
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });

    attendance.push({
        name: name,
        time: timeString,
        timestamp: now.toISOString()
    });

    saveAttendance();
    participantNameInput.value = '';
    logMessage.textContent = `✅ ${name} logged in at ${timeString}`;
    logMessage.style.color = '#2ecc71';
}

// ===== VERIFY ACCESS =====
function verifyAccess() {
    const code = accessCodeInput.value.trim();
    if (code === ACCESS_CODE) {
        loginScreen.classList.remove('active');
        mainScreen.classList.add('active');
        loadAttendance();
        startTimer();
        accessCodeInput.value = '';
        loginError.textContent = '';
    } else {
        loginError.textContent = '❌ Invalid access code. Please try again.';
        accessCodeInput.value = '';
        accessCodeInput.focus();
    }
}

// ===== TIMER =====
function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        seconds++;
        const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
        const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
        const secs = String(seconds % 60).padStart(2, '0');
        timerDisplay.textContent = `${hrs}:${mins}:${secs}`;
    }, 1000);
}

// ===== SEND EMAIL REPORT =====
function sendEmailReport() {
    if (attendance.length === 0) {
        alert('⚠️ No attendance records to send.');
        return;
    }

    let tableRows = '';
    attendance.forEach((person, index) => {
        tableRows += `
            <tr>
                <td style="padding:8px 12px;border:1px solid #ddd;">${index + 1}</td>
                <td style="padding:8px 12px;border:1px solid #ddd;">${escapeHtml(person.name)}</td>
                <td style="padding:8px 12px;border:1px solid #ddd;">${person.time}</td>
                <td style="padding:8px 12px;border:1px solid #ddd;">✅ Present</td>
            </tr>
        `;
    });

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    const timeStr = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    const emailHTML = `
        <!DOCTYPE html>
        <html>
        <head><meta charset="UTF-8"></head>
        <body style="font-family:Arial,sans-serif;color:#333;max-width:700px;margin:0 auto;">
            <div style="background:linear-gradient(135deg,#667eea,#764ba2);padding:30px;border-radius:12px 12px 0 0;color:white;text-align:center;">
                <h1 style="margin:0;">📋 Meeting Attendance Report</h1>
            </div>
            <div style="background:#f9f9f9;padding:25px;border-radius:0 0 12px 12px;border:1px solid #e0e0e0;border-top:none;">
                <p><strong>📅 Date:</strong> ${dateStr}</p>
                <p><strong>⏰ Time:</strong> ${timeStr}</p>
                <p><strong>👥 Total Attendees:</strong> ${attendance.length}</p>
                <hr style="border:1px solid #e0e0e0;margin:20px 0;" />
                <h3>Attendance List</h3>
                <table style="width:100%;border-collapse:collapse;font-size:14px;">
                    <thead>
                        <tr style="background:#667eea;color:white;">
                            <th style="padding:10px 12px;text-align:left;">#</th>
                            <th style="padding:10px 12px;text-align:left;">Name</th>
                            <th style="padding:10px 12px;text-align:left;">Time In</th>
                            <th style="padding:10px 12px;text-align:left;">Status</th>
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
                <hr style="border:1px solid #e0e0e0;margin:20px 0;" />
                <p style="font-size:13px;color:#999;text-align:center;">
                    Generated by Meeting Attendance System
                </p>
            </div>
        </body>
        </html>
    `;

    // Copy email content to clipboard (works without EmailJS setup)
    const textToCopy = `ATTENDANCE REPORT\nDate: ${dateStr}\nTime: ${timeStr}\nTotal: ${attendance.length}\n\n${attendance.map((p, i) => `${i+1}. ${p.name} - ${p.time}`).join('\n')}`;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        alert('✅ Attendance data copied to clipboard!\n\nPaste it into an email and send to ssegawaarnold85@gmail.com');
    }).catch(() => {
        // Fallback: Show in alert
        alert('📋 Attendance Report:\n\n' + textToCopy + '\n\nPlease copy this and send via email.');
    });
}

// ===== RESET =====
function resetAttendance() {
    if (confirm('⚠️ Are you sure you want to clear all attendance records?')) {
        attendance = [];
        saveAttendance();
        seconds = 0;
        timerDisplay.textContent = '00:00:00';
        logMessage.textContent = '🔄 Attendance reset';
        logMessage.style.color = '#e74c3c';
    }
}

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        if (loginScreen.classList.contains('active')) {
            verifyAccess();
        } else if (mainScreen.classList.contains('active') && 
                   document.activeElement === participantNameInput) {
            logAttendance();
        }
    }
});

// ===== INIT =====
accessCodeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') verifyAccess();
});

participantNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') logAttendance();
});