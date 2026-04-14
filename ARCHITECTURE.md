# Arquitetura do Projeto: Salt Daddy

Este projeto segue uma arquitetura em camadas e baseada em funcionalidades, otimizada para o **React Router 7 (Framework Mode)**.

## Estrutura de Pastas (Raiz: `app/`)

- `app/assets/`: Recursos estáticos (imagens, fontes, globais).
- `app/components/common/`: Componentes de UI puramente reutilizáveis (botões, inputs, modais).
- `app/context/`: Provedores de contexto do React (ex: `AuthContext`).
- `app/features/`: Módulos agrupados por funcionalidade que contêm lógica de negócio compartilhada.
- `app/hooks/`: Hooks customizados reutilizáveis em todo o projeto.
- `app/layouts/`: Componentes de estrutura de página (ex: `MainLayout`).
- `app/pages/`: Módulos de rota (páginas). Cada página segue o padrão:
  - `index.ts`: Ponto de entrada (Route Module) que integra View e Controller.
  - `view/`: Componentes de apresentação (JSX e estilos).
  - `controller/`: Hooks que gerenciam o estado e a lógica da página.
  - `types/`: Definições de tipos exclusivas daquela página.
- `app/services/`: Integração com APIs externas (ex: `api.ts`).
- `app/types/`: Interfaces e tipos globais.
- `app/utils/`: Funções utilitárias e constantes.

## Padrões Adotados

1.  **Feature-Based Organization:** Agrupamos arquivos relacionados por funcionalidade, não apenas por tipo de arquivo.
2.  **Separação de Preocupações:** A lógica de negócio (Controller) fica separada da interface (View).
3.  **Aliases de Importação:** Utilizamos `@/` para apontar para a raiz da pasta `app/`.
4.  **Type Safety:** Uso rigoroso de TypeScript para evitar erros em tempo de execução.
5.  **Component Reusability:** Componentes pequenos e compostos para máxima reutilização.

## Como criar uma nova página

1. Crie uma pasta em `app/pages/nome-da-pagina/`.
2. Crie os subdiretórios `view/`, `controller/` e `types/`.
3. Defina a rota no arquivo central `app/routes.ts`.

---
*Documentação gerada para Mave (Gemini CLI).*
