import { apiClient, withAdminHeaders } from '@/services/apiClient';
import { API_ENDPOINTS, API_BASE_URL } from '@/config/api';
import { AdminAccount, DashboardResponse, Idea, Member } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
  adminGroup?: string;
}

interface LoginResponse {
  success: boolean;
  message?: string;
  admin?: AdminAccount;
}

export const loginRequest = async (payload: LoginPayload): Promise<AdminAccount> => {
  const response = await apiClient.post<LoginResponse>(API_ENDPOINTS.login, payload);

  if (!response.data.success || !response.data.admin) {
    throw new Error(response.data.message || 'Invalid credentials');
  }

  return response.data.admin;
};

export const fetchDashboard = async (admin: AdminAccount): Promise<DashboardResponse> => {
  const response = await apiClient.get<DashboardResponse>(API_ENDPOINTS.dashboard, {
    headers: withAdminHeaders(admin)
  });
  return response.data;
};

export const fetchMembers = async (admin: AdminAccount): Promise<Member[]> => {
  const response = await apiClient.get<Member[]>(API_ENDPOINTS.members, {
    headers: withAdminHeaders(admin)
  });
  return response.data;
};

export const fetchPendingMembers = async (admin: AdminAccount): Promise<Member[]> => {
  const response = await apiClient.get<Member[]>(API_ENDPOINTS.pendingMembers, {
    headers: withAdminHeaders(admin)
  });
  return response.data;
};

export const approveMember = async (admin: AdminAccount, id: string): Promise<void> => {
  await apiClient.post(
    API_ENDPOINTS.approveMember(id),
    { approvedBy: admin.username },
    { headers: withAdminHeaders(admin) }
  );
};

export const rejectMember = async (admin: AdminAccount, id: string): Promise<void> => {
  await apiClient.post(API_ENDPOINTS.rejectMember(id), {}, { headers: withAdminHeaders(admin) });
};

export const fetchIdeas = async (admin: AdminAccount): Promise<Idea[]> => {
  const response = await apiClient.get<Idea[]>(API_ENDPOINTS.ideas, {
    headers: withAdminHeaders(admin)
  });
  return response.data;
};

export const implementIdea = async (admin: AdminAccount, id: string) => {
  const res = await apiClient.put(`${API_BASE_URL}/api/admin/ideas/${id}`, { status: 'implemented' }, { headers: withAdminHeaders(admin) });
  return res.data;
};

export const deleteIdea = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_BASE_URL}/api/admin/ideas/${id}`, { headers: withAdminHeaders(admin) });
};



// ===== Extended admin endpoints =====
export const fetchEvents = async (admin: AdminAccount) => {
  const res = await apiClient.get<any[]>(API_ENDPOINTS.events, { headers: withAdminHeaders(admin) });
  const d:any=res.data; return Array.isArray(d) ? d : (d?.events || []);
};
export const uploadEventImage = async (admin: AdminAccount, asset: { uri: string; mimeType?: string | null; fileName?: string | null }) => {
  let uri = asset.uri;
  let fileName = asset.fileName || 'event-image.jpg';
  try {
    const ImageManipulator = await import('expo-image-manipulator');
    const result = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 1600 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
    );
    uri = result.uri;
    fileName = 'event-image.jpg';
  } catch {
    // If manipulation fails, upload the original file
  }
  const formData = new FormData();
  formData.append('file', {
    uri,
    name: fileName,
    type: 'image/jpeg'
  } as any);
  const response = await fetch(`${API_BASE_URL}/api/admin/events/upload`, {
    method: 'POST',
    headers: {
      ...(withAdminHeaders(admin) as Record<string, string>),
      Accept: 'application/json',
    },
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Failed to upload image');
  }
  return data;
};

export const createEvent = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(API_ENDPOINTS.events, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteEvent = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_ENDPOINTS.events}/${id}`, { headers: withAdminHeaders(admin) });
};

export const fetchSongs = async (admin: AdminAccount) => {
  const res = await apiClient.get<any[]>(API_ENDPOINTS.songs, { headers: withAdminHeaders(admin) });
  const d:any=res.data; return Array.isArray(d) ? d : (d?.songs || []);
};
export const createSong = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(API_ENDPOINTS.songs, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteSong = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_ENDPOINTS.songs}/${id}`, { headers: withAdminHeaders(admin) });
};

export const fetchSupportItems = async (admin: AdminAccount) => {
  const res = await apiClient.get(`${API_BASE_URL}/api/admin/support-items?group=${admin.adminGroup}`, { headers: withAdminHeaders(admin) });
  return res.data?.items || res.data || [];
};
export const createSupportItem = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(`${API_BASE_URL}/api/admin/support-items`, { group: admin.adminGroup, ...data }, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteSupportItem = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_BASE_URL}/api/admin/support-items/${id}?group=${admin.adminGroup}`, { headers: withAdminHeaders(admin) });
};

export const fetchWhatsAppGroups = async (admin: AdminAccount) => {
  const res = await apiClient.get(API_ENDPOINTS.whatsappAdminGroups, { headers: withAdminHeaders(admin) });
  return res.data?.groups || [];
};
export const createWhatsAppGroup = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(API_ENDPOINTS.whatsappAdminGroups, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const updateWhatsAppGroup = async (admin: AdminAccount, id: string, data: any) => {
  const res = await apiClient.put(`${API_ENDPOINTS.whatsappAdminGroups}/${id}`, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteWhatsAppGroup = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_ENDPOINTS.whatsappAdminGroups}/${id}`, { headers: withAdminHeaders(admin) });
};
export const fetchWhatsAppRequests = async (admin: AdminAccount) => {
  const res = await apiClient.get(API_ENDPOINTS.whatsappAdminRequests, { headers: withAdminHeaders(admin) });
  return res.data?.requests || [];
};
export const decideWhatsAppRequest = async (admin: AdminAccount, id: string, approve: boolean) => {
  await apiClient.post(`${API_ENDPOINTS.whatsappAdminRequests}/${id}/decision`, { approve }, { headers: withAdminHeaders(admin) });
};

export const fetchAttendanceSessions = async (admin: AdminAccount) => {
  const res = await apiClient.get(`${API_BASE_URL}/api/attendance/sessions?group=${admin.adminGroup}`, { headers: withAdminHeaders(admin) });
  return res.data?.sessions || [];
};
export const createAttendanceSession = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(`${API_BASE_URL}/api/attendance/sessions`, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteAttendanceSession = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_BASE_URL}/api/attendance/sessions/${id}`, { headers: withAdminHeaders(admin) });
};
export const fetchAttendanceRoster = async (admin: AdminAccount, sessionId: string) => {
  const res = await apiClient.get(`${API_BASE_URL}/api/attendance/sessions/${sessionId}/roster`, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const saveAttendanceRecords = async (admin: AdminAccount, sessionId: string, records: any[]) => {
  const res = await apiClient.put(`${API_BASE_URL}/api/attendance/sessions/${sessionId}/records`, { records }, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const createSinger = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(`${API_BASE_URL}/api/attendance/singers`, data, { headers: withAdminHeaders(admin) });
  return res.data;
};

export const fetchSuperAdmins = async (admin: AdminAccount) => {
  const res = await apiClient.get(`${API_BASE_URL}/api/admin/super-admins`, { headers: withAdminHeaders(admin) });
  return res.data?.admins || [];
};
export const createSuperAdmin = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(`${API_BASE_URL}/api/admin/super-admins/create`, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteSuperAdmin = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_BASE_URL}/api/admin/super-admins/${id}`, { headers: withAdminHeaders(admin) });
};
export const suspendSuperAdmin = async (admin: AdminAccount, id: string, adminGroup: string) => {
  await apiClient.put(`${API_BASE_URL}/api/admin/super-admins/${id}/suspend?adminGroup=${adminGroup}`, {}, { headers: withAdminHeaders(admin) });
};
export const approveSuperAdmin = async (admin: AdminAccount, id: string, adminGroup: string) => {
  await apiClient.put(`${API_BASE_URL}/api/admin/super-admins/${id}/approve?adminGroup=${adminGroup}`, {}, { headers: withAdminHeaders(admin) });
};
export const fetchGlobalActivities = async (admin: AdminAccount) => {
  const res = await apiClient.get(`${API_BASE_URL}/api/admin/super-admin/home/activities`, { headers: withAdminHeaders(admin) });
  return res.data?.events || [];
};
export const createGlobalActivity = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(`${API_BASE_URL}/api/admin/super-admin/home/activities`, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteGlobalActivity = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_BASE_URL}/api/admin/super-admin/home/activities/${id}`, { headers: withAdminHeaders(admin) });
};
export const fetchGlobalIdeas = async (admin: AdminAccount) => {
  const res = await apiClient.get(`${API_BASE_URL}/api/admin/super-admin/home/ideas`, { headers: withAdminHeaders(admin) });
  return res.data?.ideas || [];
};
export const implementGlobalIdea = async (admin: AdminAccount, id: string) => {
  await apiClient.put(`${API_BASE_URL}/api/admin/super-admin/home/ideas/${id}/implement`, {}, { headers: withAdminHeaders(admin) });
};
export const deleteGlobalIdea = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_BASE_URL}/api/admin/super-admin/home/ideas/${id}`, { headers: withAdminHeaders(admin) });
};
export const fetchGlobalSupport = async (admin: AdminAccount) => {
  const res = await apiClient.get(API_ENDPOINTS.globalSupport, { headers: withAdminHeaders(admin) });
  return res.data?.support || {};
};
export const saveGlobalSupport = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.put(API_ENDPOINTS.updateGlobalSupport, data, { headers: withAdminHeaders(admin) });
  return res.data;
};

// CEP Members
export const fetchCepMembers = async (admin: AdminAccount) => {
  const res = await apiClient.get(API_ENDPOINTS.cepMembers, { headers: withAdminHeaders(admin) });
  return res.data?.members || [];
};
export const createCepMember = async (admin: AdminAccount, data: any) => {
  const res = await apiClient.post(API_ENDPOINTS.members, data, { headers: withAdminHeaders(admin) });
  return res.data;
};
export const deleteCepMember = async (admin: AdminAccount, id: string) => {
  await apiClient.delete(`${API_ENDPOINTS.members}/${id}`, { headers: withAdminHeaders(admin) });
};
