O arquivo de configuração do nginx está em: 

/etc/nginx/sites-available/default
server {
    listen 80;
    server_name rob.vps.webdock.cloud;

    location / {
        root /var/www/projects;
        index index.html;
        try_files  / =404;
    }

    location /worklog/api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade ;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host ;
        proxy_cache_bypass ;
    }

    location = /worklog/index.html {
        alias /var/www/projects/worklog-app/dist/index.html;
        add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate";
        add_header Pragma "no-cache";
        expires 0;
    }

    location /worklog {
        alias /var/www/projects/worklog-app/dist/;
        index index.html;
        try_files  / /worklog/index.html;
    }

    location /sample {
        alias /var/www/projects/sample/;
        index index.html;
        try_files  / /sample/index.html;
    }
}

Quero apenas que você faça o que eu pedi exatamente: primeiramente quero que acesse a VPS entenda a estrutura de funcionamento.

Basicamente tenho um diretório onde tenho os meus projetos e uma página orquestradora (Home Page "https://rob.vps.webdock.cloud") que lista os projetos e permite que eu acesse cada um deles.

Home Page: /var/www/projects/index.html

Project worklog-api: /var/www/projects/worklog-api port 3000
Project worklog-app: /var/www/projects/worklog-app

Quero que faça a seguinte alteração: Remova os projetos worklog-api e worklog-app e exclua os diretorios em seguida atualize a home (/var/www/projects/index.html) para que não liste mais os projetos removidos.

Atualize o arquivo /etc/nginx/sites-available/default para que não liste mais os projetos removidos, apenas a Home pege.

### 3. Gerenciamento da VPS
- **IMPORTANTE:**  Como esse é um servidor de testes você está autorizado a gerenciá-lo sem afetar os projetos que já lá estão.
- **Tecnologia:** Webdock.io
- **Função:** Gerenciamento da VPS
- **SSH:** ssh admin@rob.vps.webdock.cloud (Senha removida por segurança)

**OBS:** O servidor está configurado com **nginx**. Portanto antes de alterar as configurações deve verificar o que lá está atualmente e apenas adaptá-lo ao que eu pedi.



