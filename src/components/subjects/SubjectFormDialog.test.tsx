import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@/test/test-utils';
import userEvent from '@testing-library/user-event';
import { SubjectFormDialog, parseMinAttendancePct } from './SubjectFormDialog';
import type { Subject } from '@/types/subjects';

const subject: Subject = {
  id: 's1', user_id: 'u', name: 'Programação Avançada', slug: 'pa', abbreviation: 'PA', professor: 'Patrício',
  room: 'D.1.03', color: '#D4860B', min_attendance_pct: 80, created_at: null, updated_at: null,
};

describe('parseMinAttendancePct', () => {
  it('aceita inteiros de 0 a 100', () => {
    expect(parseMinAttendancePct('0')).toBe(0);
    expect(parseMinAttendancePct('75')).toBe(75);
    expect(parseMinAttendancePct('100')).toBe(100);
  });

  it('recusa vazio, texto, decimais e fora do intervalo', () => {
    for (const value of ['', '  ', 'abc', '75.5', '-1', '101']) {
      expect(parseMinAttendancePct(value)).toBeNull();
    }
  });
});

describe('SubjectFormDialog', () => {
  it('não submete sem nome nem abreviatura e diz o que falta', async () => {
    const onSubmit = vi.fn();
    render(<SubjectFormDialog open onOpenChange={() => {}} onSubmit={onSubmit} language="pt" />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Criar cadeira' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Escreve o nome da cadeira.')).toBeInTheDocument();
    expect(screen.getByText('Escreve uma abreviatura, até 6 caracteres.')).toBeInTheDocument();
  });

  it('submete os valores limpos, com campos vazios a null', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<SubjectFormDialog open onOpenChange={() => {}} onSubmit={onSubmit} language="pt" />);
    await user.type(screen.getByLabelText('Nome'), '  Redes de Computadores ');
    await user.type(screen.getByLabelText('Abreviatura'), 'RC');
    await user.click(screen.getByRole('button', { name: 'Criar cadeira' }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Redes de Computadores', abbreviation: 'RC', professor: null, room: null, color: null, min_attendance_pct: 75,
      }),
    );
  });

  it('ao editar, também não deixa apagar o nome', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<SubjectFormDialog open onOpenChange={() => {}} onSubmit={onSubmit} subject={subject} language="pt" />);
    expect(screen.getByLabelText('Nome')).toHaveValue('Programação Avançada');
    await user.clear(screen.getByLabelText('Nome'));
    await user.click(screen.getByRole('button', { name: 'Guardar alterações' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('recusa presenças mínimas fora de 0–100', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();
    render(<SubjectFormDialog open onOpenChange={() => {}} onSubmit={onSubmit} subject={subject} language="pt" />);
    await user.clear(screen.getByLabelText('Presenças mínimas (%)'));
    await user.type(screen.getByLabelText('Presenças mínimas (%)'), '140');
    await user.click(screen.getByRole('button', { name: 'Guardar alterações' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Tem de ser um número inteiro entre 0 e 100.')).toBeInTheDocument();
  });

  it('bloqueia o botão enquanto guarda, para não criar duas vezes', async () => {
    let finish: () => void = () => {};
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    const user = userEvent.setup();
    render(<SubjectFormDialog open onOpenChange={() => {}} onSubmit={onSubmit} subject={subject} language="pt" />);
    await user.click(screen.getByRole('button', { name: 'Guardar alterações' }));
    expect(screen.getByRole('button', { name: 'A guardar…' })).toBeDisabled();
    finish();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Guardar alterações' })).toBeEnabled());
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
