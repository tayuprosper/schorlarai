'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getProjects() {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  const { data: projects, error } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching projects:', error);
    return { error: 'Failed to load projects' };
  }

  return { projects };
}

export async function createProject(formData: FormData) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  const title = formData.get('title') as string;
  const topic = formData.get('topic') as string;
  const style = formData.get('style') as string;

  if (!title || !topic) {
    return { error: 'Title and Topic are required' };
  }

  const { data: project, error } = await supabase
    .from('projects')
    .insert([
      {
        user_id: user.id,
        title,
        topic,
        style: style || 'APA 7th',
      }
    ])
    .select()
    .single();

  if (error) {
    console.error('Error creating project:', error);
    return { error: 'Failed to create project' };
  }

  revalidatePath('/dashboard');
  revalidatePath('/projects');
  
  return { project };
}
