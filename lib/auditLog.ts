import { supabase } from './supabase';

export interface AuditLogEntry {
  action: string;
  targetType?: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function auditLog(
  action: string,
  targetType?: string,
  targetId?: string,
  details?: Record<string, unknown>,
  ipAddress?: string,
) {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.warn('Cannot create audit log: user not authenticated');
      return;
    }

    const { error } = await supabase.from('audit_logs').insert({
      admin_id: user.id,
      action,
      target_type: targetType,
      target_id: targetId,
      details,
      ip_address: ipAddress,
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.error('Failed to create audit log:', error);
    }
  } catch (err) {
    console.error('Error creating audit log:', err);
  }
}
