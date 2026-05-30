'use server';

import { createClient } from '@/utils/supabase/server';

export async function getProjectDocument(projectId: string) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: 'Not authenticated' };

  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('id, title, topic, style, content, word_count')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (projectError || !project) {
    return { error: 'Project not found' };
  }

  return { project };
}

export async function updateProjectDocument(projectId: string, content: string, wordCount: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('projects')
    .update({ content, word_count: wordCount, updated_at: new Date().toISOString() })
    .eq('id', projectId)
    .eq('user_id', user.id);

  if (error) {
    console.error('Error saving document:', error);
    return { error: 'Failed to save' };
  }

  return { success: true };
}
