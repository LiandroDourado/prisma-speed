# Histórico de versões

O número da versão muda a cada atualização, por menor que seja:

- **Correção ou ajuste pequeno:** sobe o último número (1.3.0 → 1.3.1)
- **Função ou visual novo:** sobe o número do meio (1.3.1 → 1.4.0)
- **Mudança grande:** sobe o primeiro número (1.4.0 → 2.0.0)

## 1.4.0 — 12/12/2026
- Novo ícone principal: roteador com selo laranja de velocímetro, maior e ocupando o quadro todo
- Mesmo ícone na aba do navegador, no menu, na tela "Sobre", na tela de servidores,
  na imagem de compartilhamento, no app do celular e no ZimaOS
- Imagem de compartilhamento com o ícone inteiro ao lado do nome e data no formato dd/mm/aaaa
- Para o ZimaOS mostrar o ícone novo, importe o `docker-compose.yml` de novo

## 1.3.1 — 12/12/2026
- Pacote do ZimaOS enxuto: de 5.249 para cerca de 160 arquivos e de 72 MB para 16 MB
  (o servidor passa a ser um único arquivo `app/server.js`)
- Quem já instalou precisa importar o `docker-compose.yml` novo uma vez

## 1.3.0 — 12/12/2026
- Ícones internos ilustrados no mesmo estilo do ícone principal (35 ícones)

## 1.2.1 — 12/12/2026
- Ícone do ZimaOS sem fundo e ampliado

## 1.2.0 — 12/12/2026
- Novo nome: Prisma Speed, com ícone de roteador com raio
- Tela "Sobre" com crédito ao MySpeed original; aviso de atualização do MySpeed desligado
- Pacote para o ZimaOS na pasta `prisma-speed`

## 1.1.0 — 12/12/2026
- Painel novo com gráficos de 24 h, 7 dias, 30 dias e 12 meses, resumo mensal,
  qualidade da conexão, mapa de calor por horário e latência
- Tema claro e escuro, português do Brasil como padrão
- Histórico limitado a 12 meses

## 1.0.9
- Versão do MySpeed (gnmyt) usada como base
