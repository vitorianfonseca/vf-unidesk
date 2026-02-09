# Contribuir para o VF Unidesk

Obrigado pelo interesse em contribuir para o VF Unidesk! Este guia vai ajudar-te a configurar o ambiente de desenvolvimento e a seguir as nossas convenções.

## Pré-requisitos

- Node.js >= 20
- npm >= 9
- Git

## Configuração do Ambiente

1. **Clone o repositório**
   ```bash
   git clone https://github.com/vitorianfonseca/vf-unidesk-main.git
   cd vf-unidesk-main
   ```

2. **Instala as dependências**
   ```bash
   npm install
   ```

3. **Configura as variáveis de ambiente**

   Cria um ficheiro `.env.local` na raiz do projeto:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Inicia o servidor de desenvolvimento**
   ```bash
   npm run dev
   ```

   A aplicação estará disponível em `http://localhost:8080`

## Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Compila a aplicação para produção |
| `npm run preview` | Pré-visualiza a build de produção |
| `npm run lint` | Verifica o código com ESLint |
| `npm run test` | Executa os testes em modo watch |
| `npm run test:run` | Executa os testes uma vez |
| `npm run test:coverage` | Executa os testes com cobertura |

## Estrutura do Projeto

```
src/
├── components/          # Componentes React reutilizáveis
│   ├── dashboard/       # Componentes do dashboard
│   ├── editor/          # Editor BlockNote
│   ├── layout/          # Layout (sidebar, header)
│   ├── schedule/        # Calendário e horários
│   ├── settings/        # Configurações
│   ├── ui/              # Componentes shadcn/ui
│   └── upload/          # Upload de ficheiros
├── hooks/               # Custom React hooks
├── integrations/        # Integrações (Supabase)
├── lib/                 # Utilitários
├── pages/               # Páginas da aplicação
├── services/            # Serviços e API calls
├── types/               # Tipos TypeScript
└── utils/               # Funções utilitárias
```

## Convenções de Código

### Nomenclatura

- **Componentes**: PascalCase (`AppHeader.tsx`, `BlockNoteEditor.tsx`)
- **Hooks**: camelCase com prefixo `use` (`useAuth.tsx`, `useSubjects.ts`)
- **Serviços**: camelCase com sufixo `.service` (`notes.service.ts`)
- **Tipos**: PascalCase em ficheiros dedicados (`subjects.ts` em `/types`)

### Estilo de Código

- Usa TypeScript para todo o código
- Segue as regras do ESLint configurado
- Usa componentes funcionais com hooks
- Prefere composição a herança

### Componentes

```tsx
// Bom
export function MyComponent({ prop1, prop2 }: MyComponentProps) {
  return <div>...</div>;
}

// Evitar
export default function({ prop1, prop2 }) { ... }
```

### Hooks

```tsx
// Bom - hook separado
export function useMyFeature() {
  const [state, setState] = useState();
  // ...
  return { state, actions };
}

// Usar no componente
function MyComponent() {
  const { state, actions } = useMyFeature();
}
```

## Workflow de Git

### Branches

- `main` - branch principal, sempre estável
- `feature/*` - novas funcionalidades
- `fix/*` - correções de bugs
- `docs/*` - documentação

### Commits

Usa mensagens de commit descritivas em português:

```
feat: adiciona upload múltiplo de ficheiros
fix: corrige validação de formulário
docs: atualiza README
refactor: reorganiza hooks de autenticação
```

### Pull Requests

1. Cria uma branch a partir de `main`
2. Faz as alterações necessárias
3. Garante que os testes passam (`npm run test:run`)
4. Garante que o lint passa (`npm run lint`)
5. Cria um PR com descrição clara

## Testes

Usamos Vitest para testes unitários e de integração.

```tsx
// MyComponent.test.tsx
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('...')).toBeInTheDocument();
  });
});
```

## Base de Dados (Supabase)

### Tabelas Principais

- `profiles` - Perfis de utilizador
- `subjects` - Cadeiras/disciplinas
- `notes` - Notas de estudo
- `folders` - Organização de notas
- `exams` - Exames
- `assignments` - Trabalhos
- `grades` - Notas/avaliações
- `attendance` - Presenças

### Row Level Security (RLS)

Todas as tabelas têm RLS ativo. Os utilizadores só podem aceder aos seus próprios dados.

## Dúvidas?

Abre uma [issue](https://github.com/vitorianfonseca/vf-unidesk-main/issues) ou contacta a equipa.
