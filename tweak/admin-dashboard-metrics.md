# Mocking Admin Dashboard com Tweak 🛠️

Para visualizar as funcionalidades da **US-03.1: Admin Views Basic Dashboard Metrics** sem precisar de permissões reais no Auth0 ou no Banco de Dados, você pode usar a extensão **Tweak** (Chrome/Edge) para interceptar e modificar as respostas da API.

## 1. Mock de Autenticação (Admin Role)

Este mock engana o sistema para que ele acredite que o usuário logado possui o papel de `ADMIN`.

- **URL (Regex):** `.*/users/sync`
- **Method:** `POST`
- **Status Code:** `200`
- **Response Body (JSON):**

```json
{
  "id": "dev-admin-id",
  "email": "admin.dev@parenthub.com",
  "name": "Admin Developer",
  "picture": "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin",
  "role": "ADMIN"
}
```

## 2. Mock de Métricas do Dashboard

Este mock fornece os dados que serão exibidos nos cards do Dashboard Administrativo.

- **URL (Regex):** `.*/admin/metrics`
- **Method:** `GET`
- **Status Code:** `200`
- **Response Body (JSON):**

```json
{
  "totalUsers": 1248,
  "totalBuyers": 832,
  "totalSellers": 416,
  "pendingSellerRequests": 15
}
```

## Como Usar:

1. Instale a extensão [Tweak](https://tweak-extension.com/).
2. Abra o painel do Tweak no navegador.
3. Adicione as duas regras acima.
4. Certifique-se de que as regras estão ativas (ícone de "play").
5. Recarregue a página do Dashboard.

---

_Nota: Este método é puramente para desenvolvimento visual e testes de interface no cliente._
