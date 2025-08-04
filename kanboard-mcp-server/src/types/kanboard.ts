export interface KanboardConfig {
  url: string;
  apiKey: string;
  username?: string;
}

export interface JsonRpcRequest {
  jsonrpc: string;
  method: string;
  id: number;
  params?: Record<string, any>;
}

export interface JsonRpcResponse<T = any> {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
}

export interface KanboardProject {
  id: string;
  name: string;
  is_active: string;
  token: string;
  last_modified: string;
  is_public: string;
  is_private: string;
  default_swimlane: string;
  show_default_swimlane: string;
  description: string;
  identifier: string;
  start_date: string;
  end_date: string;
  owner_id: string;
  priority_default: string;
  priority_start: string;
  priority_end: string;
  url: {
    board: string;
    calendar: string;
    list: string;
  };
}

export interface KanboardTask {
  id: string;
  title: string;
  description: string;
  date_creation: string;
  date_completed: string;
  date_modification: string;
  date_due: string;
  date_started: string;
  time_estimated: string;
  time_spent: string;
  color_id: string;
  project_id: string;
  column_id: string;
  owner_id: string;
  position: string;
  is_active: string;
  score: string;
  category_id: string;
  swimlane_id: string;
  date_moved: string;
  recurrence_status: string;
  recurrence_trigger: string;
  recurrence_factor: string;
  recurrence_timeframe: string;
  recurrence_basedate: string;
  recurrence_parent: string;
  recurrence_child: string;
  priority: string;
  external_provider: string;
  external_uri: string;
  url: string;
}

export interface KanboardColumn {
  id: string;
  title: string;
  position: string;
  project_id: string;
  task_limit: string;
  description: string;
  hide_in_dashboard: string;
}

export interface KanboardSwimlane {
  id: string;
  name: string;
  position: string;
  is_active: string;
  project_id: string;
  description: string;
}

export interface KanboardUser {
  id: string;
  username: string;
  password: string;
  role: string;
  is_ldap_user: string;
  name: string;
  email: string;
  google_id: string;
  github_id: string;
  notifications_enabled: string;
  timezone: string;
  language: string;
  disable_login_form: string;
  twofactor_activated: string;
  twofactor_secret: string;
  token: string;
  notifications_filter: string;
  nb_failed_login: string;
  lock_expiration_date: string;
  gitlab_id: string;
  is_active: string;
  avatar_path: string;
}