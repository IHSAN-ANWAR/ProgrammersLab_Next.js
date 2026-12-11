/**
 * PHP Backend API helper
 * Since we use static export, all API calls go to PHP backend
 */

const getBase = () => {
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
};

export const phpApi = {
  // Auth
  me:       () => fetch(`${getBase()}/user-session.php`),
  login:    (data) => fetch(`${getBase()}/user-login.php`,    { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }),
  register: (data) => fetch(`${getBase()}/user-register.php`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }),
  logout:   () => fetch(`${getBase()}/user-logout.php`,       { method: 'POST' }),

  // Data
  courses:    () => fetch(`${getBase()}/api/get_courses.php`),
  notices:    () => fetch(`${getBase()}/admin/get_notice.php`),
  services:   () => fetch(`${getBase()}/api/get_services.php`),
  portfolio:  () => fetch(`${getBase()}/api/get_portfolio.php`),
  jobOpenings:() => fetch(`${getBase()}/api/get_jobs.php`),
  
  // Forms
  contact:    (data) => fetch(`${getBase()}/api/submit_contact.php`,    { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }),
  enroll:     (data) => fetch(`${getBase()}/api/submit_enroll.php`,     { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }),
  applyJob:   (data) => fetch(`${getBase()}/api/submit_job_apply.php`,  { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }),

  // Teacher/Student
  myTeacher:  () => fetch(`${getBase()}/api/get_my_teacher.php`),
  chatSend:   (data) => fetch(`${getBase()}/send_teacher_message.php`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) }),
  chatGet:    (params) => fetch(`${getBase()}/get_chat_messages.php?${new URLSearchParams(params)}`),

  // Enrollments
  enrollments: () => fetch(`${getBase()}/api/get_enrollments.php`),
  messages:    () => fetch(`${getBase()}/api/get_messages.php`),
};
