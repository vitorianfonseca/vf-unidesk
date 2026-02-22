import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { logger } from '@/lib/logger';

const exampleContents = {
  introduction: [
    {
      type: 'heading',
      content: [{ type: 'text', text: 'Introdução', styles: {} }],
      attrs: { level: 1 }
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Este é um exemplo de nota. Pode editar e adicionar o conteúdo que precisares.' }
      ]
    },
    {
      type: 'bulletListItem',
      content: [{ type: 'text', text: 'Tópico 1' }]
    },
    {
      type: 'bulletListItem',
      content: [{ type: 'text', text: 'Tópico 2' }]
    }
  ] as Json,

  summary: [
    {
      type: 'heading',
      content: [{ type: 'text', text: 'Resumo', styles: {} }],
      attrs: { level: 1 }
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Resumo dos conceitos principais:', styles: { bold: true } }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Adiciona aqui os pontos mais importantes da matéria.' }
      ]
    }
  ] as Json,

  exercises: [
    {
      type: 'heading',
      content: [{ type: 'text', text: 'Exercícios', styles: {} }],
      attrs: { level: 1 }
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Exercício 1:', styles: { bold: true } }
      ]
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Espaço para resolver exercícios e problemas.' }
      ]
    }
  ] as Json,

  lecture: [
    {
      type: 'heading',
      content: [{ type: 'text', text: 'Apontamentos de Aula', styles: {} }],
      attrs: { level: 1 }
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Notas tiradas durante a aula.' }
      ]
    }
  ] as Json
};

export async function seedDemoDataForSubject(subjectId: string) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Create 3 folders
    const folders = [
      { name: 'Aulas', description: 'Apontamentos das aulas', position: 1 },
      { name: 'Resumos', description: 'Resumos da matéria', position: 2 },
      { name: 'Exercícios', description: 'Exercícios resolvidos', position: 3 },
    ];

    const createdFolders = [];

    for (const folder of folders) {
      const { data: createdFolder, error: folderError } = await supabase
        .from('folders')
        .insert({
          subject_id: subjectId,
          name: folder.name,
          description: folder.description,
          position: folder.position,
        })
        .select()
        .single();

      if (folderError) {
        logger.error(`Error creating folder ${folder.name}`, folderError);
        continue;
      }

      createdFolders.push(createdFolder);
    }

    // Create 1 note in each folder (3 notes total)
    const notesData = [
      {
        folder: createdFolders.find(f => f.name === 'Aulas'),
        notes: [
          { title: 'Aula 1 - Introdução', content: exampleContents.introduction, position: 1 },
        ]
      },
      {
        folder: createdFolders.find(f => f.name === 'Resumos'),
        notes: [
          { title: 'Resumo - Capítulo 1', content: exampleContents.summary, position: 1 },
        ]
      },
      {
        folder: createdFolders.find(f => f.name === 'Exercícios'),
        notes: [
          { title: 'Exercícios - Série 1', content: exampleContents.exercises, position: 1 },
        ]
      },
    ];

    for (const folderData of notesData) {
      if (!folderData.folder) continue;

      for (const note of folderData.notes) {
        const { data: createdNote, error: noteError } = await supabase
          .from('notes')
          .insert({
            subject_id: subjectId,
            folder_id: folderData.folder.id,
            title: note.title,
            content: note.content,
            position: note.position,
            is_pinned: false,
            created_by: user.id,
          })
          .select()
          .single();

        if (noteError) {
          logger.error(`Error creating note ${note.title}`, noteError);
          continue;
        }

        // Add user as collaborator
        await supabase
          .from('note_collaborators')
          .insert({
            note_id: createdNote.id,
            user_id: user.id,
            role: 'owner',
          });
      }
    }

    // No root notes - only notes in folders

    return { success: true };
  } catch (error) {
    logger.error('Error seeding demo data', error);
    return { success: false, error };
  }
}
