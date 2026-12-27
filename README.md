# localhost

Jogo de simulação de vida em pixel art sobre ser dev no Brasil. TypeScript e Phaser 3, com contas e save na nuvem no Supabase.

## Rodar

```
npm install
bash build.sh
npx http-server public -p 8123
```

Sem as variáveis abaixo, o jogo funciona sem conta e salva só no navegador.

| Variável | Para quê |
| --- | --- |
| `NUVEM_URL` | Endereço do projeto no Supabase |
| `NUVEM_CHAVE` | Chave publicável (nunca a secreta) |
| `NUVEM_ENTRADAS` | Jeitos de entrar: `google`, `email`. Junte `codigo` (`email,codigo`) quando o e-mail trouxer só o código, sem link |

## Banco

As tabelas e funções ficam em `supabase/migrations`. Para testar tudo na máquina: `npx supabase start`, servir `public/` na porta 8123 e rodar `node testes/conta.cjs aparelhos` (ou `conflito`, `perdas`, `apagar`, `segura`).

## Direitos

© 2026 juancerqueiramiranda. Todos os direitos reservados. O código está aqui para leitura; copiar, redistribuir ou publicar o jogo precisa de autorização do autor.
