# Site da RP Multimarcas

Site estático (HTML, CSS e JavaScript, sem build), no visual "Noite Neon" do protótipo. O estoque vem da `rp-api`; o formulário de contato envia para a API e aparece no RP Painel.

| Página | O que tem |
| --- | --- |
| `index.html` | Chamada principal com a foto de um carro em destaque, busca rápida, destaques do estoque e diferenciais |
| `estoque.html` | Filtros (busca, categoria, marca, preço) e ordenação. Os filtros ficam no endereço, então dá para mandar o link de uma busca |
| `detalhes.html?id=N` | Galeria, ficha, opcionais, simulador de parcela, "Tenho interesse" e "Dar meu carro na troca" |
| `contato.html` | Formulário de contato. Com `?assunto=vender` vira a página "Venda seu carro" |

## Antes de publicar

Edite **`js/config.js`**: WhatsApp (número e como aparece escrito), endereço, cidade, horário, Instagram, Facebook, link do mapa e o texto de "Procedência garantida". O endereço da API também fica lá.

Se o domínio não for `rpmultimarcas.com.br`, troque também as tags `og:url` e `og:image` no topo de cada `.html` (é o que aparece quando alguém compartilha o link no WhatsApp).

## Publicar no GitHub Pages

1. Suba esta pasta para um repositório no GitHub.
2. **Settings → Pages → Deploy from a branch** → `main`, pasta `/ (root)`.
3. Domínio próprio: em **Custom domain** coloque o domínio da loja; o GitHub cria o arquivo `CNAME`. No DNS do domínio, aponte para o GitHub Pages conforme a [documentação](https://docs.github.com/pt/pages/configuring-a-custom-domain-for-your-github-pages-site).
4. Na API (Railway), a variável `SITE_ORIGIN` precisa ter o endereço do site, senão o formulário de contato é recusado pelo navegador.

## Testar no computador

Com a API rodando em `http://localhost:3000`:

```bash
python -m http.server 5500
```

e abra `http://localhost:5500`. Em `localhost` o site usa a API local automaticamente (a API precisa de `SITE_ORIGIN=http://localhost:5500`).
