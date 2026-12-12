<p align="center">
  <img src="docs/img/icone.png" width="120" alt="Ícone do Prisma Speed">
</p>

<h1 align="center">Prisma Speed</h1>

<p align="center">
  Testes de velocidade da internet automáticos, com painel em português, gráficos fáceis de analisar,
  tema claro e escuro e histórico de até 12 meses.
</p>

<p align="center">
  <img src="docs/img/painel-light.png" width="49%" alt="Painel no tema claro">
  <img src="docs/img/painel-dark.png" width="49%" alt="Painel no tema escuro">
</p>

## Recursos

- **Painel** com as médias de 30 dias de download, upload, ping e jitter, comparadas com os 30 dias anteriores
- **Gráfico de velocidade** de 24 horas, 7 dias, 30 dias ou 12 meses, com a linha da velocidade contratada
- **Resumo de 12 meses**: média, mínimo e máximo de cada mês e ping médio
- **Qualidade da conexão**: percentual de testes dentro do esperado, abaixo do esperado e com falha
- **Melhores e piores horários**: mapa de calor por dia da semana e hora
- **Tema claro e escuro**, que segue o sistema na primeira visita
- **Português do Brasil** como idioma padrão
- **Histórico de até 12 meses**: os testes mais antigos são apagados automaticamente
- Testes por **Ookla, LibreSpeed ou Cloudflare**, agendados por expressão cron
- Notificações por Discord, Telegram, Gotify, ntfy, Pushover, Webhook, HealthChecks e InfluxDB
- Métricas para Prometheus/Grafana

## Instalação no ZimaOS

1. Baixe o arquivo `Prisma Speed <versão>.zip` na página de [Releases](../../releases) e descompacte
   (ou gere o pacote com `bash scripts/package-zimaos.sh`).
2. Copie a pasta `prisma-speed` para `/DATA/AppData`.
3. Na App Store do ZimaOS, clique em **+** → **Instalar aplicativo personalizado** e importe o arquivo `docker-compose.yml`.
4. Abra `http://IP-DO-ZIMAOS:5216`.

O passo a passo completo está em [`zimaos/LEIA-ME.txt`](zimaos/LEIA-ME.txt).

## Instalação com Docker

```bash
docker build -t prisma-speed .
docker run -d --name prisma-speed -p 5216:5216 \
  -e TZ=America/Sao_Paulo \
  -v prisma-speed-data:/myspeed/data \
  --restart unless-stopped prisma-speed
```

## Desenvolvimento

Requer o [Bun](https://bun.sh).

```bash
bun install
cd client && bun install && cd ..
bun run dev
```

## Como contribuir

O código só é alterado pelo mantenedor. Sugestões e correções são bem-vindas por
[issues](../../issues) (relatar problemas ou pedir recursos) e por pull requests, que são revisados antes de qualquer mudança.
Veja [CONTRIBUTING.md](CONTRIBUTING.md).

## Versões

A versão atual é a **1.3.1**. O número muda a cada atualização; veja o [histórico de versões](CHANGELOG.md).

## Créditos e licença

O Prisma Speed é baseado no [MySpeed](https://github.com/gnmyt/myspeed), criado por
[gnmyt](https://github.com/gnmyt), e é distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
