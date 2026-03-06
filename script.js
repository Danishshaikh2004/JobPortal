// API Base URL
const API_BASE = 'http://localhost:5000/api';

// Navigation and Section Management
function showSection(id, event) {
    if (id === 'home') {
        const user = JSON.parse(localStorage.getItem('user'));
        const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
        const userDashboardHome = document.getElementById('userDashboardHome');
        
        // Hide ALL sections completely (both class and inline style)
        document.querySelectorAll("section").forEach((sec) => {
            sec.classList.remove("active");
            sec.style.setProperty('display', 'none', 'important');
        });
        
        if (user && user.type === 'recruiter') {
            // Show recruiter dashboard
            if (recruiterDashboardHome) {
                recruiterDashboardHome.style.display = 'block';
                loadRecruiterDashboardData();
            }
            if (userDashboardHome) userDashboardHome.style.display = 'none';
        } else if (user && user.type === 'user') {
            // User dashboard for logged in users - show recommended jobs
            if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
            if (userDashboardHome) {
                userDashboardHome.style.display = 'block';
                loadUserDashboardData();
            }
        } else {
            // Common homepage for non-logged in users
            const homeSections = ['heroSection', 'categoriesSection', 'jobCategories', 'ctaSection', 'companiesSection', 'newsletterSection'];
            homeSections.forEach(sectionId => {
                const section = document.getElementById(sectionId);
                if (section) {
                    section.classList.add("active");
                    section.style.display = 'block';
                }
            });
            if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
            if (userDashboardHome) userDashboardHome.style.display = 'none';
        }
    } else if (id === 'profile') {
        const user = JSON.parse(localStorage.getItem('user'));
        const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
        const userDashboardHome = document.getElementById('userDashboardHome');
        
        // Hide all sections with !important to override CSS
        document.querySelectorAll("section").forEach((sec) => {
            sec.classList.remove("active");
            sec.style.setProperty('display', 'none', 'important');
        });
        
        // Hide dashboards
        if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
        if (userDashboardHome) userDashboardHome.style.display = 'none';
        
        if (user && user.type === 'recruiter') {
            const recruiterProfile = document.getElementById('recruiterProfile');
            if (recruiterProfile) {
                recruiterProfile.classList.add('active');
                recruiterProfile.style.display = 'block';
            }
            loadRecruiterProfile();
            loadRecruiterJobs();
        } else if (user && user.type === 'user') {
            const userProfile = document.getElementById('userProfile');
            if (userProfile) {
                userProfile.classList.add('active');
                userProfile.style.display = 'block';
            }
            loadUserProfile();
        } else {
            showSection('login');
            showNotification('Please login to view your profile', 'error');
            return;
        }
    } else if (id === 'jobs') {
        // Jobs section - only for logged in users
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            showNotification('Please login to browse jobs', 'error');
            showSection('login');
            return;
        }
        
        // Hide all sections
        document.querySelectorAll("section").forEach((sec) => {
            sec.classList.remove("active");
            sec.style.setProperty('display', 'none', 'important');
        });
        
        // Hide dashboards
        const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
        const userDashboardHome = document.getElementById('userDashboardHome');
        if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
        if (userDashboardHome) userDashboardHome.style.display = 'none';
        
        // Show jobs section
        const jobsSection = document.getElementById('jobs');
        if (jobsSection) {
            jobsSection.classList.add('active');
            jobsSection.style.display = 'block';
            loadJobs();
        }
    } else {
        // Handle other sections (login, register, post, jobs, etc.)
        document.querySelectorAll("section").forEach((sec) => {
            sec.classList.remove("active");
            sec.style.display = 'none';
        });
        const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
        const userDashboardHome = document.getElementById('userDashboardHome');
        if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
        if (userDashboardHome) userDashboardHome.style.display = 'none';
        const selectedSection = document.getElementById(id);
        if (selectedSection) {
            selectedSection.classList.add("active");
            selectedSection.style.display = 'block';
        }
    }

    document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.remove("active"));
    if (event && event.target) {
        event.target.classList.add("active");
    } else {
        document.querySelectorAll(".nav-btn").forEach((btn) => {
            if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(id)) {
                btn.classList.add("active");
            }
        });
    }
    window.scrollTo(0, 0);
}

// Function to increment view count for a job
async function incrementJobView(jobId) {
    try {
        await fetch(`${API_BASE}/jobs/${jobId}/view`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (err) {
        console.error('Error incrementing view:', err);
    }
}

// Load Recruiter Dashboard Data
async function loadRecruiterDashboardData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        const response = await fetch(`${API_BASE}/jobs/my-jobs`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const jobs = await response.json();
            
            // Calculate real stats
            let totalViews = 0;
            let totalApplicants = 0;
            let acceptedCount = 0;
            
            jobs.forEach(job => {
                totalViews += job.views || 0;
                totalApplicants += job.applicants ? job.applicants.length : 0;
                acceptedCount += job.applicants ? job.applicants.filter(a => a.status === 'accepted').length : 0;
            });
            
            // Update dashboard hero stats
            const totalJobsCountHome = document.getElementById('totalJobsCountHome');
            const totalJobsCountHome2 = document.getElementById('totalJobsCountHome2');
            const totalViewsCountHome = document.getElementById('totalViewsCountHome');
            const totalViewsCountHome2 = document.getElementById('totalViewsCountHome2');
            const totalApplicantsCountHomeRecruiter = document.getElementById('totalApplicantsCountHomeRecruiter');
            const totalApplicantsCountHome2 = document.getElementById('totalApplicantsCountHome2');
            const acceptedCountHome = document.getElementById('acceptedCountHome');
            const acceptedCountHome2 = document.getElementById('acceptedCountHome2');
            
            if (totalJobsCountHome) totalJobsCountHome.textContent = jobs.length;
            if (totalJobsCountHome2) totalJobsCountHome2.textContent = jobs.length;
            if (totalViewsCountHome) totalViewsCountHome.textContent = totalViews;
            if (totalViewsCountHome2) totalViewsCountHome2.textContent = totalViews;
            if (totalApplicantsCountHomeRecruiter) totalApplicantsCountHomeRecruiter.textContent = totalApplicants;
            if (totalApplicantsCountHome2) totalApplicantsCountHome2.textContent = totalApplicants;
            if (acceptedCountHome) acceptedCountHome.textContent = acceptedCount;
            if (acceptedCountHome2) acceptedCountHome2.textContent = acceptedCount;
            
            console.log('Recruiter dashboard loaded - Jobs:', jobs.length, 'Views:', totalViews, 'Applicants:', totalApplicants);
        } else {
            console.error('Error loading recruiter jobs:', response.status);
        }
    } catch (err) {
        console.error('Error loading recruiter dashboard data:', err);
    }
    
    // Also load recent applicants for the dashboard
    loadRecentApplicantsForDashboard();
}

// Load Recent Applicants for Dashboard
async function loadRecentApplicantsForDashboard() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        const response = await fetch(`${API_BASE}/jobs/applicants`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const applicants = await response.json();
            displayRecentApplicants(applicants);
        }
    } catch (err) {
        console.error('Error loading recent applicants:', err);
    }
}

function displayRecentApplicants(applicants) {
    const recentApplicantsList = document.getElementById('recentApplicantsList');
    if (!recentApplicantsList) return;
    
    if (!applicants || applicants.length === 0) {
        recentApplicantsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No Applicants Yet</h3>
                <p>When candidates apply to your jobs, they will appear here</p>
            </div>
        `;
        return;
    }
    
    // Sort by date and show only the 5 most recent
    const sortedApplicants = [...applicants].sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    const recent5 = sortedApplicants.slice(0, 5);
    
    let html = '';
    recent5.forEach(applicant => {
        const user = applicant.userId || {};
        const statusClass = applicant.status === 'accepted' ? 'status-accepted' : 
                          applicant.status === 'rejected' ? 'status-rejected' : 'status-pending';
        const statusText = applicant.status === 'accepted' ? 'Accepted' : 
                         applicant.status === 'rejected' ? 'Rejected' : 'Pending';
        
        html += `
            <div class="recent-applicant-item" style="display: flex; align-items: center; padding: 12px; background: white; border-radius: 8px; margin-bottom: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <span style="padding: 3px 8px; border-radius: 10px; font-size: 0.7rem; background: ${applicant.status === 'accepted' ? '#d1fae5' : applicant.status === 'rejected' ? '#fee2e2' : '#fef3c7'}; color: ${applicant.status === 'accepted' ? '#065f46' : applicant.status === 'rejected' ? '#991b1b' : '#92400e'};">
                        ${statusText}
                    </span>
                    <p style="margin: 3px 0 0; font-size: 0.65rem; color: #9ca3af;">${new Date(applicant.appliedAt).toLocaleDateString()}</p>
                </div>
            </div>
        `;
    });
    
    if (applicants.length > 5) {
        html += `
            <div style="text-align: center; margin-top: 10px;">
                <button onclick="showRecruiterApplicants()" style="background: none; border: none; color: #4f46e5; cursor: pointer; font-size: 0.85rem; font-weight: 500;">
                    View all ${applicants.length} applicants <i class="fas fa-arrow-right" style="margin-left: 4px;"></i>
                </button>
            </div>
        `;
    }
    
    recentApplicantsList.innerHTML = html;
}

// Delete Job Function
async function acceptJob(jobId) {
    if (!confirm('Are you sure you want to accept this job?')) {
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to accept jobs', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/accept/${jobId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            showNotification('Job accepted successfully! ✅');
            loadRecruiterJobs();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to accept job', 'error');
        }
    } catch (err) {
        showNotification('Error accepting job', 'error');
    }
}

async function deleteJob(jobId) {
    if (!confirm('Are you sure you want to delete this job?')) {
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to delete jobs', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/${jobId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            showNotification('Job deleted successfully! 🗑️');
            loadRecruiterJobs();
            loadRecruiterDashboardData();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to delete job', 'error');
        }
    } catch (err) {
        console.error('Error deleting job:', err);
        showNotification('Error deleting job', 'error');
    }
}

// Load Recruiter Jobs for Profile Page
async function loadRecruiterJobs() {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('No token found');
        return;
    }
    
    console.log('Token found:', token.substring(0, 20) + '...');
    
    try {
        const response = await fetch(`${API_BASE}/jobs/my-jobs`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        console.log('Response status:', response.status);
        
        if (response.ok) {
            const jobs = await response.json();
            
            // Calculate real stats
            let totalViews = 0;
            let totalApplicants = 0;
            let acceptedCount = 0;
            
            jobs.forEach(job => {
                totalViews += job.views || 0;
                totalApplicants += job.applicants ? job.applicants.length : 0;
                acceptedCount += job.applicants ? job.applicants.filter(a => a.status === 'accepted').length : 0;
            });
            
            // Update stats
            const totalJobsCount = document.getElementById('totalJobsCount');
            const totalViewsCount = document.getElementById('totalViewsCount');
            const totalApplicantsCount = document.getElementById('totalApplicantsCount');
            if (totalJobsCount) totalJobsCount.textContent = jobs.length;
            if (totalViewsCount) totalViewsCount.textContent = totalViews;
            if (totalApplicantsCount) totalApplicantsCount.textContent = totalApplicants;
            
            // Update accepted count in profile dashboard
            const acceptedStatCards = document.querySelectorAll('#recruiterDashboard .stat-card .stat-value');
            if (acceptedStatCards[3]) acceptedStatCards[3].textContent = acceptedCount;
            
            const myJobsList = document.getElementById('myJobsList');
            if (myJobsList) {
                if (jobs.length === 0) {
                    myJobsList.innerHTML = `<div class="empty-state"><i class="fas fa-briefcase"></i><h3>No Jobs Posted Yet</h3><p>Start by posting your first job opening</p><button class="view-more-btn" onclick="showSection('post')">Post a Job</button></div>`;
                } else {
                    myJobsList.innerHTML = '';
                    jobs.forEach(job => {
                        const jobDiv = document.createElement('div');
                        jobDiv.className = 'job-card';
                        jobDiv.innerHTML = `
                            <div class="job-card-header">
                                <div class="company-logo"><i class="fas fa-building"></i></div>
                                <div class="job-type-tags"><span class="tag-fulltime">${job.jobType || 'Full Time'}</span></div>
                            </div>
                            <div class="job-card-body">
                                <h3>${job.title}</h3>
                                <p class="company-name"><i class="fas fa-building"></i> ${job.company}</p>
                                <p class="job-location"><i class="fas fa-map-marker-alt"></i> ${job.location}</p>
                                <div class="job-details">
                                    <span><i class="fas fa-money-bill-wave"></i> ${job.salary}</span>
                                    <span><i class="fas fa-clock"></i> ${job.experience}</span>
                                </div>
                                <div class="job-stats" style="margin-top: 10px; display: flex; gap: 15px; font-size: 0.85rem; color: #64748b;">
                                    <span><i class="fas fa-eye"></i> ${job.views || 0} views</span>
                                    <span><i class="fas fa-users"></i> ${job.applicants ? job.applicants.length : 0} applicants</span>
                                </div>
                            </div>
                            <div class="job-card-footer">
                                <span class="posted-date"><i class="fas fa-calendar-alt"></i> ${new Date(job.createdAt).toLocaleDateString()}</span>
                                <div class="job-actions">
                                    <button class="apply-btn" style="background: #ef4444;" onclick="deleteJob('${job._id}')">Delete</button>
                                </div>
                            </div>
                        `;
                        myJobsList.appendChild(jobDiv);
                    });
                }
            }
            console.log('Recruiter jobs loaded:', jobs.length);
        } else {
            const error = await response.json();
            console.error('Error loading recruiter jobs:', response.status, error);
            showNotification('Error: ' + error.error, 'error');
        }
    } catch (err) {
        console.error('Error loading recruiter jobs:', err);
    }
}

// Load Applicants for Recruiter
async function loadApplicants() {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('No token found');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/applicants`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const applicants = await response.json();
            displayApplicants(applicants);
        } else {
            const error = await response.json();
            console.error('Error loading applicants:', error);
            showNotification('Error loading applicants: ' + error.error, 'error');
        }
    } catch (err) {
        console.error('Error loading applicants:', err);
    }
}

// Display Applicants in the Recruiter Applicants Section
function displayApplicants(applicants) {
    const applicantsContainer = document.getElementById('recruiterApplicants');
    if (!applicantsContainer) return;
    
    if (applicants.length === 0) {
        applicantsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No Applicants Yet</h3>
                <p>When candidates apply to your jobs, they will appear here</p>
            </div>
        `;
        return;
    }
    
    let html = '<div class="applicants-list">';
    
    applicants.forEach(applicant => {
        const user = applicant.userId || {};
        const statusClass = applicant.status === 'accepted' ? 'status-accepted' : 
                          applicant.status === 'rejected' ? 'status-rejected' : 'status-pending';
        const statusText = applicant.status === 'accepted' ? 'Accepted' : 
                         applicant.status === 'rejected' ? 'Rejected' : 'Pending';
        
        html += `
            <div class="applicant-card">
                <div class="applicant-header">
                    <div class="applicant-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="applicant-info">
                        <h3>${user.name || 'Unknown'}</h3>
                        <p class="applicant-email"><i class="fas fa-envelope"></i> ${user.email || 'No email'}</p>
                        <p class="applicant-job"><i class="fas fa-briefcase"></i> Applied for: ${applicant.jobTitle}</p>
                    </div>
                    <div class="applicant-status ${statusClass}">
                        ${statusText}
                    </div>
                </div>
                <div class="applicant-details">
                    ${user.location ? `<p><i class="fas fa-map-marker-alt"></i> ${user.location}</p>` : ''}
                    ${user.experience ? `<p><i class="fas fa-briefcase"></i> ${user.experience}</p>` : ''}
                    ${user.skills && user.skills.length > 0 ? `<div class="applicant-skills">${user.skills.slice(0, 5).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}</div>` : ''}
                </div>
                <div class="applicant-actions">
                    ${applicant.status === 'pending' ? `
                        <button class="action-btn-accept" onclick="acceptApplicant('${applicant._id}', '${applicant.jobId}')">
                            <i class="fas fa-check"></i> Accept
                        </button>
                        <button class="action-btn-reject" onclick="rejectApplicant('${applicant._id}', '${applicant.jobId}')">
                            <i class="fas fa-times"></i> Reject
                        </button>
                    ` : ''}
                    <button class="action-btn-remove" onclick="removeApplicant('${applicant._id}', '${applicant.jobId}')">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
                <div class="applicant-date">
                    Applied on: ${new Date(applicant.appliedAt).toLocaleDateString()}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    applicantsContainer.innerHTML = html;
}

// Accept Applicant
async function acceptApplicant(applicantId, jobId) {
    if (!confirm('Are you sure you want to accept this applicant?')) {
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to accept applicants', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/accept-applicant/${applicantId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ jobId })
        });
        
        if (response.ok) {
            const data = await response.json();
            showNotification('Applicant accepted successfully! ✅');
            loadApplicants();
            loadRecruiterDashboardData();
            loadRecruiterJobs();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to accept applicant', 'error');
        }
    } catch (err) {
        console.error('Error accepting applicant:', err);
        showNotification('Error accepting applicant', 'error');
    }
}

// Reject Applicant
async function rejectApplicant(applicantId, jobId) {
    if (!confirm('Are you sure you want to reject this applicant?')) {
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to reject applicants', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/reject-applicant/${applicantId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ jobId })
        });
        
        if (response.ok) {
            showNotification('Applicant rejected ❌');
            loadApplicants();
            loadRecruiterJobs();
            loadRecruiterDashboardData();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to reject applicant', 'error');
        }
    } catch (err) {
        console.error('Error rejecting applicant:', err);
        showNotification('Error rejecting applicant', 'error');
    }
}

// Remove Applicant
async function removeApplicant(applicantId, jobId) {
    if (!confirm('Are you sure you want to remove this applicant? This action cannot be undone.')) {
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to remove applicants', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/remove-applicant/${applicantId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ jobId })
        });
        
        if (response.ok) {
            showNotification('Applicant removed 🗑️');
            loadApplicants();
            loadRecruiterDashboardData();
            loadRecruiterJobs();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to remove applicant', 'error');
        }
    } catch (err) {
        console.error('Error removing applicant:', err);
        showNotification('Error removing applicant', 'error');
    }
}

function heroSearch() {
    const searchInput = document.getElementById("heroSearchInput").value;
    const locationInput = document.getElementById("heroLocationInput").value;
    document.getElementById("searchInput").value = searchInput;
    document.getElementById("locationFilter").value = locationInput;
    filterJobs();
    showSection('home');
    showNotification(`Searching for "${searchInput}" in "${locationInput || 'all locations'}"`);
}

function searchPopular(tag) { document.getElementById("heroSearchInput").value = tag; heroSearch(); }
function filterByCategory(category) { document.getElementById("searchInput").value = category; filterJobs(); showSection('home'); showNotification(`Showing ${category} jobs`); }

// Search by category from the homepage
function searchByCategory(category) {
    document.getElementById("searchInput").value = category;
    filterJobs();
    showSection('jobs');
    showNotification(`Showing ${category} jobs`);
}

function filterJobs() {
    const searchInput = document.getElementById("searchInput").value.toLowerCase();
    const locationFilter = document.getElementById("locationFilter").value.toLowerCase();
    const jobTypeFilter = document.getElementById("jobTypeFilter").value.toLowerCase();
    document.querySelectorAll(".job-card").forEach((job) => {
        const jobTitle = job.querySelector("h3")?.textContent.toLowerCase() || '';
        const jobCompany = job.querySelector(".company-name")?.textContent.toLowerCase() || '';
        const jobLocation = job.querySelector(".job-location")?.textContent.toLowerCase() || '';
        let jobType = "";
        job.querySelectorAll(".job-type-tags span").forEach(tag => { jobType += tag.textContent.toLowerCase() + " "; });
        const matchesSearch = jobTitle.includes(searchInput) || jobCompany.includes(searchInput);
        const matchesLocation = locationFilter === "" || jobLocation.includes(locationFilter);
        const matchesJobType = jobTypeFilter === "" || jobType.includes(jobTypeFilter.toLowerCase());
        job.style.display = (matchesSearch && matchesLocation && matchesJobType) ? "block" : "none";
    });
}

function validateEmail(email) { const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; return emailRegex.test(email); }
function validatePassword(password) { return password.length >= 6; }

async function login(e) {
    e.preventDefault();
    const type = document.getElementById("loginType").value;
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    if (!validateEmail(email)) { alert("Please enter a valid email address!"); return; }
    if (!validatePassword(password)) { alert("Password must be at least 6 characters long!"); return; }
    try {
        const response = await fetch(`${API_BASE}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, type }) });
        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification("Login Successful! Welcome back 👋");
            document.querySelector("#login form").reset();
            updateNavVisibility();
            showSection('home');
        } else { alert(data.error || 'Login failed'); }
    } catch (err) { alert('Error logging in'); }
}

async function register(e) {
    e.preventDefault();
    const name = document.getElementById("regName").value;
    const email = document.getElementById("regEmail").value;
    const password = document.getElementById("regPassword").value;
    const confirm = document.getElementById("regConfirm").value;
    const type = document.getElementById("regType").value;
    if (name.length < 3) { alert("Name must be at least 3 characters long!"); return; }
    if (!validateEmail(email)) { alert("Please enter a valid email address!"); return; }
    if (!validatePassword(password)) { alert("Password must be at least 6 characters long!"); return; }
    if (password !== confirm) { alert("Passwords do not match!"); return; }
    try {
        const response = await fetch(`${API_BASE}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password, type }) });
        const data = await response.json();
        if (response.ok) { showNotification("Account Created Successfully! 🎉 Please login to continue."); document.querySelector("#register form").reset(); setTimeout(() => showSection("login"), 2000); }
        else { alert(data.error || 'Registration failed'); }
    } catch (err) { alert('Error registering user'); }
}

async function apply(e, jobId, jobTitle) {
    e.preventDefault();
    if (!isLoggedIn()) { showNotification('Please login to apply for jobs', 'error'); showSection('login'); return; }
    if (isRecruiter()) { showNotification('Recruiters cannot apply for jobs', 'error'); return; }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to apply for jobs', 'error');
        showSection('login');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/apply/${jobId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            showNotification(`Applied for ${jobTitle}! ✅ We'll contact you soon.`);
            // Refresh recruiter dashboard to update view counts
            loadRecruiterDashboardData();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to apply for job', 'error');
        }
    } catch (err) {
        console.error('Error applying for job:', err);
        showNotification('Error applying for job', 'error');
    }
}

function saveJob(btn) {
    const icon = btn.querySelector('i');
    // Find the job ID from the job card
    const jobCard = btn.closest('.job-card');
    const jobTitleElement = jobCard ? jobCard.querySelector('h3') : null;
    const jobTitle = jobTitleElement ? jobTitleElement.textContent : '';
    
    // Find job ID from onclick attribute
    const applyBtn = jobCard ? jobCard.querySelector('.apply-btn') : null;
    let jobId = null;
    if (applyBtn) {
        const onclickAttr = applyBtn.getAttribute('onclick');
        if (onclickAttr) {
            const match = onclickAttr.match(/apply\(event,\s*'([^']+)'/);
            if (match && match[1]) {
                jobId = match[1];
            }
        }
    }
    
    if (icon.classList.contains('far')) {
        // Saving job - make API call
        if (jobId) {
            saveJobToBackend(jobId, btn);
        } else {
            // Fallback for jobs without jobId - just UI change
            icon.classList.remove('far');
            icon.classList.add('fas');
            icon.style.color = '#2563eb';
            showNotification('Job saved to your favorites! 💼');
            incrementJobView(jobId);
        }
    } else {
        // Removing saved job - make API call
        if (jobId) {
            unsaveJobFromBackend(jobId, btn);
        } else {
            // Fallback for jobs without jobId - just UI change
            icon.classList.remove('fas');
            icon.classList.add('far');
            icon.style.color = '';
            showNotification('Job removed from favorites');
        }
    }
}

// Save job to backend
async function saveJobToBackend(jobId, btn) {
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to save jobs', 'error');
        return;
    }
    
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.type !== 'user') {
        showNotification('Only job seekers can save jobs', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/save/${jobId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const icon = btn.querySelector('i');
            icon.classList.remove('far');
            icon.classList.add('fas');
            icon.style.color = '#2563eb';
            showNotification('Job saved to your favorites! 💼');
            incrementJobView(jobId);
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to save job', 'error');
        }
    } catch (err) {
        console.error('Error saving job:', err);
        showNotification('Error saving job', 'error');
    }
}

// Unsave job from backend
async function unsaveJobFromBackend(jobId, btn) {
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to remove saved jobs', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/save/${jobId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const icon = btn.querySelector('i');
            icon.classList.remove('fas');
            icon.classList.add('far');
            icon.style.color = '';
            showNotification('Job removed from favorites');
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to remove saved job', 'error');
        }
    } catch (err) {
        console.error('Error removing saved job:', err);
        showNotification('Error removing saved job', 'error');
    }
}

async function postJob(e) {
    e.preventDefault();
    if (!checkPostAccess()) return;
    const title = document.getElementById("jobTitle").value;
    const company = document.getElementById("companyName").value;
    const location = document.getElementById("jobLocation").value;
    const salary = document.getElementById("salary").value;
    const experience = document.getElementById("experience").value;
    const description = document.getElementById("description").value;
    const jobType = document.getElementById("jobType").value;
    if (title.length < 3) { alert("Please enter a valid job title!"); return; }
    if (description.length < 10) { alert("Job description must be at least 10 characters!"); return; }
    const token = localStorage.getItem('token');
    try {
        const response = await fetch(`${API_BASE}/jobs`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ title, company, location, salary, experience, description, jobType }) });
        const data = await response.json();
        if (response.ok) { showNotification(`Job posted successfully! 🚀 \n${title} at ${company}`); document.querySelector("#post form").reset(); setTimeout(() => showSection('home'), 2000); loadJobs(); }
        else if (response.status === 403) { showNotification('Only recruiters can post jobs!', 'error'); }
        else { alert(data.error || 'Failed to post job'); }
    } catch (err) { alert('Error posting job'); }
}

function subscribeNewsletter(e) {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value;
    if (!validateEmail(email)) { showNotification('Please enter a valid email address!', 'error'); return; }
    showNotification('Successfully subscribed to our newsletter! 🎉');
    document.getElementById("newsletterEmail").value = '';
}

function showNotification(message) {
    const notification = document.createElement("div");
    notification.style.cssText = `position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: white; padding: 20px 25px; border-radius: 12px; box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2); z-index: 10000; animation: slideIn 0.3s ease-in; font-weight: 500; max-width: 350px; word-wrap: break-word; display: flex; align-items: center; gap: 12px;`;
    notification.innerHTML = `<i class="fas fa-bell" style="font-size: 1.2rem;"></i><span>${message}</span>`;
    document.body.appendChild(notification);
    setTimeout(() => { notification.style.animation = "slideOut 0.3s ease-out"; setTimeout(() => notification.remove(), 300); }, 3000);
}

function updateNavVisibility() {
    const user = JSON.parse(localStorage.getItem('user'));
    const navLogin = document.querySelector('.nav-login');
    const navRegister = document.querySelector('.nav-register');
    const navUserProfile = document.getElementById('navUserProfile');
    const userNameSpan = document.getElementById('userName');
    const myJobsBtn = document.getElementById('myJobsBtn');
    const applicantsBtn = document.getElementById('applicantsBtn');
    const companiesNavBtn = document.getElementById('companiesNavBtn');

    if (user) {
        if (navLogin) navLogin.style.display = 'none';
        if (navRegister) navRegister.style.display = 'none';
        if (navUserProfile) { navUserProfile.style.display = 'flex'; if (userNameSpan) userNameSpan.textContent = user.name; }
        if (user.type === 'recruiter') {
            if (myJobsBtn) myJobsBtn.style.display = 'inline-block';
            if (applicantsBtn) applicantsBtn.style.display = 'inline-block';
            if (companiesNavBtn) companiesNavBtn.style.display = 'none';
        } else if (user.type === 'user') {
            if (myJobsBtn) myJobsBtn.style.display = 'none';
            if (applicantsBtn) applicantsBtn.style.display = 'none';
            if (companiesNavBtn) companiesNavBtn.style.display = 'inline-block';
        }
        console.log('User logged in:', user.name, 'Type:', user.type);
    } else {
        if (navLogin) navLogin.style.display = 'inline-block';
        if (navRegister) navRegister.style.display = 'inline-block';
        if (navUserProfile) navUserProfile.style.display = 'none';
        if (myJobsBtn) myJobsBtn.style.display = 'none';
        if (applicantsBtn) applicantsBtn.style.display = 'none';
        if (companiesNavBtn) companiesNavBtn.style.display = 'inline-block';
    }
}

function isRecruiter() { const user = JSON.parse(localStorage.getItem('user')); return user && user.type === 'recruiter'; }
function isLoggedIn() { return localStorage.getItem('user') !== null; }
function checkPostAccess() { if (!isLoggedIn()) { showNotification('Please login to post a job', 'error'); showSection('login'); return false; } if (!isRecruiter()) { showNotification('Only recruiters can post jobs!', 'error'); showSection('home'); return false; } return true; }

function logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); showNotification('Logged out successfully! 👋'); updateNavVisibility(); showSection('home'); }

async function loadUserProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.ok) {
            const user = await response.json();
            document.getElementById('profileName').textContent = user.name || 'User';
            document.getElementById('profileEmail').textContent = user.email || '';
            document.getElementById('displayName').textContent = user.name || 'Not set';
            document.getElementById('displayEmail').textContent = user.email || 'Not set';
            document.getElementById('displayPhone').textContent = user.phone || 'Not set';
            document.getElementById('displayLocation').textContent = user.location || 'Not set';
            document.getElementById('displayExperience').textContent = user.experience || 'Not set';
            document.getElementById('displayEducation').textContent = user.education || 'Not set';
            document.getElementById('displayBio').textContent = user.bio || 'No bio added yet.';
            const skillsContainer = document.getElementById('displaySkills');
            if (user.skills && user.skills.length > 0) { skillsContainer.innerHTML = user.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join(''); }
            else { skillsContainer.innerHTML = '<span class="skill-tag">Not set</span>'; }
            console.log('User profile loaded:', user);
        }
    } catch (err) { console.error('Error loading user profile:', err); }
}

async function loadRecruiterProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (response.ok) {
            const user = await response.json();
            document.getElementById('recruiterCompanyName').textContent = user.companyName || 'My Company';
            document.getElementById('recruiterEmail').textContent = user.email || '';
            document.getElementById('displayCompanyName').textContent = user.companyName || 'Not set';
            document.getElementById('displayIndustry').textContent = user.industry || 'Not set';
            document.getElementById('displayCompanyLocation').textContent = user.companyLocation || 'Not set';
            document.getElementById('displayCompanyWebsite').textContent = user.companyWebsite || 'Not set';
            document.getElementById('displayCompanyDescription').textContent = user.companyDescription || 'No description added yet.';
            const recruiterWelcomeName = document.getElementById('recruiterWelcomeName');
            if (recruiterWelcomeName) recruiterWelcomeName.textContent = user.companyName || 'Recruiter';
            console.log('Recruiter profile loaded:', user);
        }
    } catch (err) { console.error('Error loading recruiter profile:', err); }
}

async function toggleEditProfile() {
    const form = document.getElementById('profileEditForm');
    const token = localStorage.getItem('token');
    if (form.style.display === 'none') {
        if (token) {
            try {
                const response = await fetch(`${API_BASE}/auth/profile`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (response.ok) {
                    const user = await response.json();
                    document.getElementById('editName').value = user.name || '';
                    document.getElementById('editPhone').value = user.phone || '';
                    document.getElementById('editLocation').value = user.location || '';
                    document.getElementById('editSkills').value = user.skills ? user.skills.join(', ') : '';
                    document.getElementById('editExperience').value = user.experience || '';
                    document.getElementById('editEducation').value = user.education || '';
                    document.getElementById('editBio').value = user.bio || '';
                    document.getElementById('editResumeUrl').value = user.resumeUrl || '';
                }
            } catch (err) { console.error('Error loading profile data:', err); }
        }
        form.style.display = 'block';
        // Scroll to the edit form
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else { form.style.display = 'none'; }
}

function toggleEditRecruiter() { 
    const tabs = document.querySelectorAll('#recruiterProfile .profile-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    const contents = document.querySelectorAll('#recruiterProfile .profile-tab-content');
    contents.forEach(content => content.classList.remove('active'));
    const overviewTab = Array.from(tabs).find(tab => tab.textContent.includes('Overview'));
    if (overviewTab) overviewTab.classList.add('active');
    const overviewContent = document.getElementById('recruiterOverview');
    if (overviewContent) overviewContent.classList.add('active');
    const form = document.getElementById('recruiterEditForm'); 
    form.style.display = form.style.display === 'none' ? 'block' : 'none'; 
    if (form.style.display === 'block') { form.scrollIntoView({ behavior: 'smooth', block: 'start' }); } 
}

async function updateProfile(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    const profileData = { type: 'user', name: document.getElementById('editName').value, phone: document.getElementById('editPhone').value, location: document.getElementById('editLocation').value, skills: document.getElementById('editSkills').value.split(',').map(s => s.trim()).filter(s => s), experience: document.getElementById('editExperience').value, education: document.getElementById('editEducation').value, bio: document.getElementById('editBio').value, resumeUrl: document.getElementById('editResumeUrl').value };
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(profileData) });
        if (response.ok) { const updatedUser = await response.json(); localStorage.setItem('user', JSON.stringify(updatedUser)); showNotification('Profile updated successfully! 🎉'); toggleEditProfile(); loadUserProfile(); updateNavVisibility(); }
        else { const error = await response.json(); alert(error.error || 'Failed to update profile'); }
    } catch (err) { alert('Error updating profile'); }
}

async function updateRecruiterProfile(e) {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;
    const profileData = { type: 'recruiter', companyName: document.getElementById('editCompanyName').value, industry: document.getElementById('editIndustry').value, companyLocation: document.getElementById('editCompanyLocation').value, companyWebsite: document.getElementById('editCompanyWebsite').value, companyDescription: document.getElementById('editCompanyDescription').value };
    try {
        const response = await fetch(`${API_BASE}/auth/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(profileData) });
        if (response.ok) { const updatedUser = await response.json(); localStorage.setItem('user', JSON.stringify(updatedUser)); showNotification('Company profile updated successfully! 🎉'); toggleEditRecruiter(); loadRecruiterProfile(); updateNavVisibility(); }
        else { const error = await response.json(); alert(error.error || 'Failed to update profile'); }
    } catch (err) { alert('Error updating profile'); }
}

function showProfileTab(tabName, evt) { 
    const event = evt || window.event;
    document.querySelectorAll('#userProfile .profile-tab').forEach(tab => { if (tab) tab.classList.remove('active'); });
    if (event && event.target) event.target.classList.add('active');
    document.querySelectorAll('#userProfile .profile-tab-content').forEach(content => { if (content) content.classList.remove('active'); });
    const targetContent = document.getElementById('profile' + tabName.charAt(0).toUpperCase() + tabName.slice(1));
    if (targetContent) targetContent.classList.add('active');
    
    // Load data based on tab
    if (tabName === 'overview') {
        loadUserProfile();
    } else if (tabName === 'saved') {
        loadSavedJobs();
    } else if (tabName === 'applications') {
        loadUserApplications();
    }
}

function showRecruiterTab(tabName, evt) {
    const event = evt || window.event;
    const tabs = document.querySelectorAll('#recruiterProfile .profile-tab');
    tabs.forEach(tab => { if (tab) tab.classList.remove('active'); });
    if (event && event.target) event.target.classList.add('active');
    const contents = document.querySelectorAll('#recruiterProfile .profile-tab-content');
    contents.forEach(content => { if (content) content.classList.remove('active'); });
    // Fix the ID to match HTML: 'recruiterMyJobs' not 'recruiterMyjobs'
    let contentId = 'recruiter';
    if (tabName === 'myjobs') {
        contentId += 'MyJobs';
    } else if (tabName === 'applicants') {
        contentId += 'Applicants';
    } else {
        contentId += tabName.charAt(0).toUpperCase() + tabName.slice(1);
    }
    const targetContent = document.getElementById(contentId);
    if (targetContent) targetContent.classList.add('active');
    
    // Load data based on tab
    if (tabName === 'applicants') {
        loadApplicants();
    } else if (tabName === 'myjobs') {
        loadRecruiterProfile();
        loadRecruiterJobs();
    }
}

function showUserDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.type !== 'user') {
        showNotification('Please login to view this page', 'error');
        showSection('login');
        return;
    }
    
    // Hide all sections
    document.querySelectorAll("section").forEach((sec) => {
        sec.classList.remove("active");
        sec.style.display = 'none';
    });
    
    // Hide recruiter dashboard if visible
    const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
    if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
    
    // Show user dashboard
    const userDashboardHome = document.getElementById('userDashboardHome');
    if (userDashboardHome) userDashboardHome.style.display = 'block';
    
    // Load user dashboard data
    loadUserDashboardData();
    
    window.scrollTo(0, 0);
}

function showRecruiterMyJobs() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.type !== 'recruiter') { showNotification('Please login as a recruiter to view this page', 'error'); showSection('login'); return; }
    
    // Hide all sections properly
    document.querySelectorAll("section").forEach((sec) => {
        sec.classList.remove("active");
        sec.style.setProperty('display', 'none', 'important');
    });
    
    // Hide recruiter dashboard home
    const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
    if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
    
    // Hide user dashboard home if visible
    const userDashboardHome = document.getElementById('userDashboardHome');
    if (userDashboardHome) userDashboardHome.style.display = 'none';
    
    // Show recruiter profile section
    const recruiterProfile = document.getElementById('recruiterProfile');
    if (recruiterProfile) {
        recruiterProfile.classList.add('active');
        recruiterProfile.style.display = 'block';
    }
    
    // Handle tabs
    const tabs = document.querySelectorAll('#recruiterProfile .profile-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    const myJobsTab = Array.from(tabs).find(tab => tab.textContent.includes('My Jobs'));
    if (myJobsTab) myJobsTab.classList.add('active');
    
    // Handle tab contents
    const contents = document.querySelectorAll('#recruiterProfile .profile-tab-content');
    contents.forEach(content => content.classList.remove('active'));
    const myJobsContent = document.getElementById('recruiterMyJobs');
    if (myJobsContent) myJobsContent.classList.add('active');
    
    loadRecruiterProfile();
    loadRecruiterJobs();
    window.scrollTo(0, 0);
}

function showRecruiterApplicants() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.type !== 'recruiter') { showNotification('Please login as a recruiter to view this page', 'error'); showSection('login'); return; }
    
    // Hide all sections properly
    document.querySelectorAll("section").forEach((sec) => {
        sec.classList.remove("active");
        sec.style.setProperty('display', 'none', 'important');
    });
    
    // Hide recruiter dashboard home
    const recruiterDashboardHome = document.getElementById('recruiterDashboardHome');
    if (recruiterDashboardHome) recruiterDashboardHome.style.display = 'none';
    
    // Hide user dashboard home if visible
    const userDashboardHome = document.getElementById('userDashboardHome');
    if (userDashboardHome) userDashboardHome.style.display = 'none';
    
    // Show recruiter profile section
    const recruiterProfile = document.getElementById('recruiterProfile');
    if (recruiterProfile) {
        recruiterProfile.classList.add('active');
        recruiterProfile.style.display = 'block';
    }
    
    // Handle tabs
    const tabs = document.querySelectorAll('#recruiterProfile .profile-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    const applicantsTab = Array.from(tabs).find(tab => tab.textContent.includes('Applicants'));
    if (applicantsTab) applicantsTab.classList.add('active');
    
    // Handle tab contents
    const contents = document.querySelectorAll('#recruiterProfile .profile-tab-content');
    contents.forEach(content => content.classList.remove('active'));
    const applicantsContent = document.getElementById('recruiterApplicants');
    if (applicantsContent) applicantsContent.classList.add('active');
    
    loadRecruiterProfile();
    loadApplicants();
    window.scrollTo(0, 0);
}

async function loadJobs() {
    try {
        const response = await fetch(`${API_BASE}/jobs`);
        const jobs = await response.json();
        const jobsContainer = document.getElementById('jobsContainer');
        if (!jobsContainer) return;
        jobsContainer.innerHTML = '';
        if (jobs.length === 0) { jobsContainer.innerHTML = '<p style="text-align: center; color: #64748b; grid-column: 1/-1; padding: 40px;">No jobs available at the moment. Check back later!</p>'; return; }
        jobs.forEach(job => {
            const jobDiv = document.createElement('div');
            jobDiv.className = 'job-card';
            jobDiv.innerHTML = `
                <div class="job-card-header">
                    <div class="company-logo"><i class="fas fa-building"></i></div>
                    <div class="job-type-tags"><span class="tag-fulltime">${job.jobType || 'Full Time'}</span></div>
                </div>
                <div class="job-card-body">
                    <h3>${job.title}</h3>
                    <p class="company-name"><i class="fas fa-building"></i> ${job.company}</p>
                    <p class="job-location"><i class="fas fa-map-marker-alt"></i> ${job.location}</p>
                    <div class="job-details"><span><i class="fas fa-money-bill-wave"></i> ${job.salary}</span><span><i class="fas fa-clock"></i> ${job.experience}</span></div>
                    <p class="job-skills"><span class="skill">${job.description.substring(0, 30)}...</span></p>
                </div>
                <div class="job-card-footer">
                    <span class="posted-date"><i class="fas fa-calendar-alt"></i> Recently</span>
                    <div class="job-actions">
                        <button class="save-btn" onclick="saveJob(this)" title="Save Job"><i class="far fa-bookmark"></i></button>
                        <button onclick="apply(event, '${job._id}', '${job.title}')" class="apply-btn">Apply Now</button>
                    </div>
                </div>`;
            jobsContainer.appendChild(jobDiv);
        });
    } catch (err) { console.error('Error loading jobs:', err); }
}

document.addEventListener('DOMContentLoaded', function() { showSection('home'); loadJobs(); updateNavVisibility(); document.querySelectorAll('.save-btn').forEach(btn => { btn.addEventListener('click', function() { saveJob(this); }); }); });

if (!document.querySelector("style[data-notifications]")) { const style = document.createElement("style"); style.setAttribute("data-notifications", "true"); style.textContent = `@keyframes slideIn { from { transform: translateX(400px); opacity: 0; } to { transform: translateX(0); opacity: 1; } } @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(400px); opacity: 0; } }`; document.head.appendChild(style); }

function toggleMobileMenu() { const navbar = document.querySelector('.navbar'); navbar.classList.toggle('mobile-active'); }
document.addEventListener('keydown', function(e) { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); const heroSearchInput = document.getElementById('heroSearchInput'); if (heroSearchInput) heroSearchInput.focus(); } if (e.key === 'Escape') { document.querySelectorAll('.notification').forEach(n => n.remove()); } });

// User Dashboard Functions

// Load User Dashboard Data
async function loadUserDashboardData() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        // Get user profile for welcome name
        const profileResponse = await fetch(`${API_BASE}/auth/profile`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (profileResponse.ok) {
            const user = await profileResponse.json();
            const userWelcomeName = document.getElementById('userWelcomeName');
            if (userWelcomeName) userWelcomeName.textContent = user.name || 'User';
        }
        
        // Get all jobs to show recommended jobs
        const jobsResponse = await fetch(`${API_BASE}/jobs`);
        if (jobsResponse.ok) {
            const jobs = await jobsResponse.json();
            // Show first 5 jobs as recommended
            const recommendedJobs = jobs.slice(0, 5);
            displayUserRecommendedJobs(recommendedJobs);
        }
        
        // Fetch real stats from APIs
        const user = JSON.parse(localStorage.getItem('user'));
        if (user && user.type === 'user') {
            // Get saved jobs count
            const savedResponse = await fetch(`${API_BASE}/jobs/saved`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            let savedCount = 0;
            if (savedResponse.ok) {
                const savedJobs = await savedResponse.json();
                savedCount = savedJobs.length;
            }
            
            // Get applications
            const applicationsResponse = await fetch(`${API_BASE}/jobs/my-applications`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            let applicationsCount = 0;
            let acceptedCount = 0;
            let pendingCount = 0;
            if (applicationsResponse.ok) {
                const applications = await applicationsResponse.json();
                applicationsCount = applications.length;
                acceptedCount = applications.filter(a => a.status === 'accepted').length;
                pendingCount = applications.filter(a => a.status === 'pending').length;
            }
            
            // Update stats
            const elements = [
                { id: 'userApplicationsCount', value: applicationsCount },
                { id: 'userApplicationsCount2', value: applicationsCount },
                { id: 'userSavedCount', value: savedCount },
                { id: 'userSavedCount2', value: savedCount },
                { id: 'userAcceptedCount', value: acceptedCount },
                { id: 'userAcceptedCount2', value: acceptedCount },
                { id: 'userPendingCount', value: pendingCount }
            ];
            
            elements.forEach(item => {
                const el = document.getElementById(item.id);
                if (el) el.textContent = item.value;
            });
        } else {
            // Set placeholder stats for non-user types
            const elements = ['userApplicationsCount', 'userApplicationsCount2', 'userSavedCount', 'userSavedCount2', 'userAcceptedCount', 'userAcceptedCount2', 'userPendingCount'];
            elements.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = '0';
            });
        }
        
        console.log('User dashboard loaded');
    } catch (err) {
        console.error('Error loading user dashboard data:', err);
    }
}

function displayUserRecommendedJobs(jobs) {
    const container = document.getElementById('userRecommendedJobs');
    if (!container) return;
    
    if (!jobs || jobs.length === 0) {
        container.innerHTML = `<div class="empty-state"><i class="fas fa-briefcase"></i><h3>No Jobs Available</h3><p>Check back later for new opportunities</p></div>`;
        return;
    }
    
    let html = '<div class="jobs-container" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">';
    
    jobs.forEach(job => {
        html += `<div class="job-card">
            <div class="job-card-header">
                <div class="company-logo"><i class="fas fa-building"></i></div>
                <div class="job-type-tags"><span class="tag-fulltime">${job.jobType || 'Full Time'}</span></div>
            </div>
            <div class="job-card-body">
                <h3>${job.title}</h3>
                <p class="company-name"><i class="fas fa-building"></i> ${job.company}</p>
                <p class="job-location"><i class="fas fa-map-marker-alt"></i> ${job.location}</p>
                <div class="job-details">
                    <span><i class="fas fa-money-bill-wave"></i> ${job.salary}</span>
                    <span><i class="fas fa-clock"></i> ${job.experience}</span>
                </div>
            </div>
            <div class="job-card-footer">
                <span class="posted-date"><i class="fas fa-calendar-alt"></i> ${new Date(job.createdAt).toLocaleDateString()}</span>
                <div class="job-actions">
                    <button class="save-btn" onclick="saveJob(this)" title="Save Job"><i class="far fa-bookmark"></i></button>
                    <button onclick="apply(event, '${job._id}', '${job.title}')" class="apply-btn">Apply Now</button>
                </div>
            </div>
        </div>`;
    });
    
    html += '</div>';
    html += `<div style="text-align: center; margin-top: 20px;"><button onclick="showSection('jobs')" style="background: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-size: 1rem;">View All Jobs <i class="fas fa-arrow-right" style="margin-left: 8px;"></i></button></div>`;
    
    container.innerHTML = html;
}

// Load User's Saved Jobs
async function loadSavedJobs() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        const response = await fetch(`${API_BASE}/jobs/saved`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const jobs = await response.json();
            displaySavedJobs(jobs);
        } else {
            const error = await response.json();
            console.error('Error loading saved jobs:', error);
            showNotification('Error loading saved jobs: ' + error.error, 'error');
        }
    } catch (err) {
        console.error('Error loading saved jobs:', err);
    }
}

// Display Saved Jobs
function displaySavedJobs(jobs) {
    const container = document.getElementById('profileSaved');
    if (!container) return;
    
    const contentDiv = container.querySelector('.profile-section');
    if (!contentDiv) return;
    
    if (!jobs || jobs.length === 0) {
        contentDiv.innerHTML = `<div class="empty-state"><i class="fas fa-bookmark"></i><h3>No Saved Jobs</h3><p>Save jobs to view them here</p></div>`;
        return;
    }
    
    let html = '<div class="jobs-container" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px;">';
    
    jobs.forEach(job => {
        html += `<div class="job-card">
            <div class="job-card-header">
                <div class="company-logo"><i class="fas fa-building"></i></div>
                <div class="job-type-tags"><span class="tag-fulltime">${job.jobType || 'Full Time'}</span></div>
            </div>
            <div class="job-card-body">
                <h3>${job.title}</h3>
                <p class="company-name"><i class="fas fa-building"></i> ${job.company}</p>
                <p class="job-location"><i class="fas fa-map-marker-alt"></i> ${job.location}</p>
                <div class="job-details">
                    <span><i class="fas fa-money-bill-wave"></i> ${job.salary}</span>
                    <span><i class="fas fa-clock"></i> ${job.experience}</span>
                </div>
            </div>
            <div class="job-card-footer">
                <span class="posted-date"><i class="fas fa-calendar-alt"></i> ${new Date(job.createdAt).toLocaleDateString()}</span>
                <div class="job-actions">
                    <button class="apply-btn" style="background: #ef4444;" onclick="unsaveJob('${job._id}', this)"><i class="fas fa-trash"></i> Remove</button>
                    <button onclick="apply(event, '${job._id}', '${job.title}')" class="apply-btn">Apply Now</button>
                </div>
            </div>
        </div>`;
    });
    
    html += '</div>';
    contentDiv.innerHTML = html;
}

// Remove Saved Job
async function unsaveJob(jobId, btn) {
    if (!confirm('Are you sure you want to remove this job from saved list?')) {
        return;
    }
    
    const token = localStorage.getItem('token');
    if (!token) {
        showNotification('Please login to remove saved jobs', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/jobs/save/${jobId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            showNotification('Job removed from saved list');
            loadSavedJobs();
        } else {
            const error = await response.json();
            showNotification(error.error || 'Failed to remove saved job', 'error');
        }
    } catch (err) {
        console.error('Error removing saved job:', err);
        showNotification('Error removing saved job', 'error');
    }
}

// Load User's Applications
async function loadUserApplications() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        const response = await fetch(`${API_BASE}/jobs/my-applications`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (response.ok) {
            const applications = await response.json();
            displayUserApplications(applications);
        } else {
            const error = await response.json();
            console.error('Error loading applications:', error);
            showNotification('Error loading applications: ' + error.error, 'error');
        }
    } catch (err) {
        console.error('Error loading applications:', err);
    }
}

// Display User's Applications
function displayUserApplications(applications) {
    const container = document.getElementById('profileApplications');
    if (!container) return;
    
    const contentDiv = container.querySelector('.profile-section');
    if (!contentDiv) return;
    
    if (!applications || applications.length === 0) {
        contentDiv.innerHTML = `<div class="empty-state"><i class="fas fa-paper-plane"></i><h3>No Applications Yet</h3><p>Apply for jobs to see your applications here</p><button class="view-more-btn" onclick="showSection('jobs')">Browse Jobs</button></div>`;
        return;
    }
    
    let html = '<div class="applications-list">';
    
    applications.forEach(application => {
        const statusClass = application.status === 'accepted' ? 'status-accepted' : 
                          application.status === 'rejected' ? 'status-rejected' : 'status-pending';
        const statusText = application.status === 'accepted' ? 'Accepted' : 
                         application.status === 'rejected' ? 'Rejected' : 'Pending';
        
        html += `<div class="application-card" style="background: white; border-radius: 12px; padding: 20px; margin-bottom: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px;">
                <div>
                    <h3 style="margin: 0 0 5px 0; color: #1f2937; font-size: 1.1rem;">${application.jobTitle}</h3>
                    <p style="margin: 0; color: #6b7280; font-size: 0.9rem;"><i class="fas fa-building"></i> ${application.company}</p>
                    <p style="margin: 5px 0 0 0; color: #9ca3af; font-size: 0.8rem;"><i class="fas fa-map-marker-alt"></i> ${application.location || 'Not specified'}</p>
                </div>
                <span class="${statusClass}" style="padding: 5px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 500;">${statusText}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e5e7eb; padding-top: 12px; margin-top: 12px;">
                <span style="color: #9ca3af; font-size: 0.8rem;"><i class="fas fa-calendar-alt"></i> Applied on: ${new Date(application.appliedAt).toLocaleDateString()}</span>
                ${application.status === 'pending' ? `<button onclick="apply(event, '${application.jobId}', '${application.jobTitle}')" class="apply-btn" style="padding: 8px 16px; font-size: 0.85rem;">Apply Again</button>` : ''}
            </div>
        </div>`;
    });
    
    html += '</div>';
    contentDiv.innerHTML = html;
}
