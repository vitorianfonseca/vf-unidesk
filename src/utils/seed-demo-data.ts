import { supabase } from '@/integrations/supabase/client';
import type { Database, Json } from '@/integrations/supabase/types';
import { logger } from '@/lib/logger';

type FolderInsert = Database['public']['Tables']['folders']['Insert'];
type NoteInsert = Database['public']['Tables']['notes']['Insert'];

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
      { name: 'Aulas' },
      { name: 'Resumos' },
      { name: 'Exercícios' },
    ];

    const createdFolders = [];

    for (const folder of folders) {
      const newFolder: FolderInsert = {
        subject_id: subjectId,
        name: folder.name,
        user_id: user.id,
      };
      const { data: createdFolder, error: folderError } = await supabase
        .from('folders')
        .insert(newFolder)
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
          { title: 'Aula 1 - Introdução', content: exampleContents.introduction },
        ]
      },
      {
        folder: createdFolders.find(f => f.name === 'Resumos'),
        notes: [
          { title: 'Resumo - Capítulo 1', content: exampleContents.summary },
        ]
      },
      {
        folder: createdFolders.find(f => f.name === 'Exercícios'),
        notes: [
          { title: 'Exercícios - Série 1', content: exampleContents.exercises },
        ]
      },
    ];

    for (const folderData of notesData) {
      if (!folderData.folder) continue;

      for (const note of folderData.notes) {
        const newNote: NoteInsert = {
          subject_id: subjectId,
          folder_id: folderData.folder.id,
          title: note.title,
          content: note.content,
          is_favorite: false,
          user_id: user.id,
        };
        const { error: noteError } = await supabase
          .from('notes')
          .insert(newNote)
          .select()
          .single();

        if (noteError) {
          logger.error(`Error creating note ${note.title}`, noteError);
          continue;
        }
      }
    }

    // No root notes - only notes in folders

    return { success: true };
  } catch (error) {
    logger.error('Error seeding demo data', error);
    return { success: false, error };
  }
}
