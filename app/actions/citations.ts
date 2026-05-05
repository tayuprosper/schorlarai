'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export interface Citation {
  id: string;
  user_id?: string;
  project_id?: string;
  title: string;
  authors: string[];
  journal: string;
  year: number | string;
  doi: string;
  abstract: string;
  citations?: number;
}

export async function getSavedCitations(projectId?: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  let query = supabase
    .from('citations')
    .select('*')
    .eq('user_id', user.id);

  if (projectId) {
    query = query.eq('project_id', projectId);
  }

  const { data: citations, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching citations:', error);
    return { error: 'Failed to load citations' };
  }

  return { citations };
}

export async function saveCitation(citation: Omit<Citation, 'id' | 'user_id'>, projectId?: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  const { data: savedCitation, error } = await supabase
    .from('citations')
    .insert([
      {
        ...citation,
        user_id: user.id,
        project_id: projectId,
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error saving citation:', error);
    return { error: 'Failed to save citation' };
  }

  revalidatePath('/citations');
  return { citation: savedCitation };
}

export async function deleteCitation(id: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  const { error } = await supabase
    .from('citations')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    console.error('Error deleting citation:', error);
    return { error: 'Failed to delete citation' };
  }

  revalidatePath('/citations');
  return { success: true };
}
