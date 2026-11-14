import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GradeSimulator } from './GradeSimulator';

const grade = (value: number, weight: number | null) => ({ grade: value, max_grade: 20, weight });

describe('GradeSimulator', () => {
  it('diz quanto é preciso no que falta para passar', () => {
    render(<GradeSimulator grades={[grade(12, 40)]} language="pt" />);
    expect(screen.getByRole('status')).toHaveTextContent('Precisas de 7,8 nos 60 % que faltam para acabar com 9,5.');
  });

  it('recalcula quando se escolhe outro alvo', async () => {
    render(<GradeSimulator grades={[grade(12, 40)]} language="pt" />);
    await userEvent.setup().click(screen.getByRole('button', { name: '14' }));
    expect(screen.getByRole('status')).toHaveTextContent('Precisas de 15,3 nos 60 % que faltam para acabar com 14.');
  });

  it('aceita o alvo escrito com vírgula', async () => {
    const user = userEvent.setup();
    render(<GradeSimulator grades={[grade(12, 40)]} language="pt" />);
    const input = screen.getByLabelText('Quero acabar com');
    await user.clear(input);
    await user.type(input, '10,5');
    expect(screen.getByRole('status')).toHaveTextContent('para acabar com 10,5.');
  });

  it('avisa quando o alvo já não é possível', () => {
    render(<GradeSimulator grades={[grade(4, 80)]} language="pt" />);
    expect(screen.getByRole('status')).toHaveTextContent('9,5 já não é possível');
  });

  it('pede os pesos em vez de inventar uma conta', () => {
    render(<GradeSimulator grades={[grade(12, null)]} language="pt" />);
    expect(screen.getByRole('status')).toHaveTextContent('Indica o peso de todas as avaliações');
    expect(screen.queryByLabelText('Quero acabar com')).not.toBeInTheDocument();
  });
});
