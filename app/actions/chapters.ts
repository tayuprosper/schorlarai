'use server';

import { createClient } from '@/utils/supabase/server';
import { revalidatePath } from 'next/cache';

export async function getChapters(projectId: string) {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return { error: 'Not authenticated' };

  // Verify the user owns the project
  const { data: project, error: projectError } = await supabase
    .from('projects')
    .select('id, title, topic, style')
    .eq('id', projectId)
    .eq('user_id', user.id)
    .single();

  if (projectError || !project) {
    return { error: 'Project not found' };
  }

  const { data: chapters, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('project_id', projectId)
    .order('order_index', { ascending: true });

  if (error) {
    console.error('Error fetching chapters:', error);
    return { error: 'Failed to load chapters' };
  }

  // If no chapters exist, create some default ones
  if (!chapters || chapters.length === 0) {
    const defaultChapters = [
      { project_id: projectId, title: 'Introduction', order_index: 0, content: '', word_count: 0 },
      { project_id: projectId, title: 'Literature Review', order_index: 1, content: '', word_count: 0 },
      { project_id: projectId, title: 'Methodology', order_index: 2, content: '', word_count: 0 },
      { project_id: projectId, title: 'Data Analysis & Results', order_index: 3, content: '', word_count: 0 },
      { project_id: projectId, title: 'Discussion', order_index: 4, content: '', word_count: 0 },
      { project_id: projectId, title: 'Conclusion', order_index: 5, content: '', word_count: 0 },
    ];

    const { data: newChapters, error: insertError } = await supabase
      .from('chapters')
      .insert(defaultChapters)
      .select();

    if (insertError) {
      console.error('Error creating default chapters:', insertError);
      return { error: 'Failed to initialize project' };
    }

    return { chapters: newChapters, project };
  }

  return { chapters, project };
}

export async function createChapter(projectId: string, title: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  // Get current max order_index
  const { data: chapters } = await supabase
    .from('chapters')
    .select('order_index')
    .eq('project_id', projectId)
    .order('order_index', { ascending: false })
    .limit(1);

  const nextOrder = chapters && chapters.length > 0 ? chapters[0].order_index + 1 : 0;

  const { data: chapter, error } = await supabase
    .from('chapters')
    .insert([{ project_id: projectId, title, order_index: nextOrder, content: '', word_count: 0 }])
    .select()
    .single();

  if (error) return { error: 'Failed to create chapter' };

  revalidatePath(`/projects/${projectId}`);
  return { chapter };
}

export async function updateChapterContent(chapterId: string, content: string, wordCount: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Not authenticated' };

  const { error } = await supabase
    .from('chapters')
    .update({ content, word_count: wordCount, updated_at: new Date().toISOString() })
    .eq('id', chapterId);

  if (error) {
    console.error('Error saving chapter:', error);
    return { error: 'Failed to save' };
  }

  return { success: true };
}
