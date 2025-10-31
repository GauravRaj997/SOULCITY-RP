export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const AUTH_ENDPOINTS = {
  SIGNUP: '/auth/signup',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh-token',
  VERIFY: '/auth/verify',
};

export const USER_ENDPOINTS = {
  GET_PROFILE: '/users/profile',
  UPDATE_PROFILE: '/users/profile',
  CHANGE_PASSWORD: '/users/change-password',
};

export const GANG_ENDPOINTS = {
  GET_ALL: '/gangs',
  GET_BY_ID: '/gangs/:id',
  CREATE: '/gangs',
  UPDATE: '/gangs/:id',
  DELETE: '/gangs/:id',
  ADD_MEMBER: '/gangs/:id/members/add',
  REMOVE_MEMBER: '/gangs/:id/members/remove',
  GET_MEMBERS: '/gangs/:id/members',
  APPROVE: '/gangs/:id/approve',
  REJECT: '/gangs/:id/reject',
};

export const DEPARTMENT_ENDPOINTS = {
  GET_ALL: '/departments',
  GET_BY_ID: '/departments/:id',
  GET_RANKS: '/departments/:id/ranks',
  GET_MEMBERS: '/departments/:id/members',
  GET_MEMBERS_BY_RANK: '/departments/:depId/ranks/:rankId/members',
};

export const ROLES = {
  ADMIN: 'admin',
  LEADER: 'leader',
  MEMBER: 'member',
};

export const FACTION_TYPES = {
  GANGS: 'gangs',
  LSPD: 'LSPD',
  BCSO: 'BCSO',
  EMS: 'EMS',
};