/** The first page after login: the dashboard for the receptionist, My Requests for a patient. */
export const homeOf = (user) => (user.role === 'RECEPTIONIST' ? '/admin/requests' : '/my-requests');
